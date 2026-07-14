import time
import json
from rest_framework.views import APIView
from rest_framework.response import Response
from .logic import search_candidates
from .evaluator import evaluate_resume_with_llm
from rest_framework.parsers import MultiPartParser, FormParser
from celery.result import AsyncResult
from .models import Resume
from .tasks import process_resume_task

class CandidateMatchView(APIView):
    def post(self, request):
        # 1. Get input from the request
        job_description = request.data.get('job_description')
        limit = int(request.data.get('limit', 5))
        
        if not job_description:
            return Response({"error": "No job description provided"}, status=400)

        # 2. Get candidates from Vector Search (Fast Librarian)
        # We convert to a list so we can slice it into batches
        matches = list(search_candidates(job_description, limit=limit))
        
        results = []
        current_rank = 1
        batch_size = 3  # Process 3 resumes at a time to respect Groq Free Tier
        
        # 3. Outer Loop: Iterate through the matches in batches
        for i in range(0, len(matches), batch_size):
            current_batch = matches[i : i + batch_size]
            
            # Inner Loop: Process each candidate in the current batch
            for match in current_batch:
                try:
                    # Deep AI Evaluation (The Scholar)
                    raw_ai_data = evaluate_resume_with_llm(job_description, match.raw_text)
                    ai_analysis = json.loads(raw_ai_data)
                except Exception as e:
                    # Fallback if the AI is busy or hits a limit
                    ai_analysis = {
                        "fit_summary": "AI is currently busy. Please try again later.",
                        "hiring_verdict": "Rate Limit Reached"
                    }

                results.append({
                    "rank": current_rank,
                    "candidate_name": match.candidate_name,
                    "semantic_score": round((1 - match.distance) * 100, 2),
                    "ai_reasoning": ai_analysis,
                    "file_url": match.file.url
                })
                
                current_rank += 1

            # 4. Cooldown: If there are more batches left, sleep for 10 seconds
            # This resets the 'Tokens Per Minute' limit for the next batch
            if i + batch_size < len(matches):
                print(f"Processed {current_rank-1} candidates. Sleeping for 10s...")
                time.sleep(10)

        # 5. Return the final analyzed list to the frontend
        return Response(results)
    
class ResumeUploadView(APIView):
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        file_obj = request.FILES.get('file')
        if not file_obj:
            return Response({"error": "No file uploaded"}, status=400)

        # 1. Save file to Database
        resume = Resume.objects.create(file=file_obj)

        # 2. START THE AI ENGINE HERE (This is the Manual Switch)
        # .delay() starts the task and returns the Celery Task object
        task = process_resume_task.delay(resume.id)

        # 3. GIVE THE TRACKING ID TO REACT
        return Response({
            "resume_id": resume.id,
            "task_id": task.id, # <--- This is the "Receipt" from Redis
            "status": "pending"
        })

class TaskStatusView(APIView):
    """
    Polls Redis to see if the AI parsing is finished.
    """
    def get(self, request, task_id):
        task_result = AsyncResult(task_id)
        
        return Response({
            "task_id": task_id,
            "status": task_result.status, # PENDING, SUCCESS, etc.
            "result": task_result.result if task_result.ready() else None
        })
    

class AllResumesView(APIView):
    def get(self, request):
        resumes = Resume.objects.all().order_by('-uploaded_at')
        data = []
        for r in resumes:
            data.append({
                "id": r.id,
                "name": r.candidate_name or "New Candidate",
                "email": r.candidate_email or "N/A",
                "date": r.uploaded_at.strftime("%b %d, %Y"),
                "file_url": r.file.url
            })
        return Response(data)

class DeleteResumeView(APIView):
    def delete(self, request, pk):
        try:
            resume = Resume.objects.get(pk=pk)
            # 1. Delete physical file from 'media/resumes/'
            if resume.file:
                resume.file.delete()
            # 2. Delete database record
            resume.delete()
            return Response({"message": "Deleted successfully"}, status=200)
        except Resume.DoesNotExist:
            return Response({"error": "Resume not found"}, status=404)
        

class BulkDeleteResumesView(APIView):
    def post(self, request):
        ids = request.data.get('ids', [])
        
        if not ids:
            return Response({"error": "No IDs provided"}, status=400)

        # 1. Fetch the resumes from the database
        resumes_to_delete = Resume.objects.filter(id__in=ids)
        
        if not resumes_to_delete.exists():
            return Response({"error": "Resumes not found"}, status=404)

        # 2. IMPORTANT: Delete the physical PDF files from the 'media' folder
        # Django's .delete() on a QuerySet does NOT delete files automatically.
        # We must loop through and delete them manually.
        for resume in resumes_to_delete:
            if resume.file:
                resume.file.delete()

        # 3. Delete the records from the Database (Postgres)
        count = resumes_to_delete.count()
        resumes_to_delete.delete()

        return Response({
            "message": f"Successfully deleted {count} records and their associated files."
        }, status=200)