import json
from celery import shared_task
from .parser import extract_text_from_pdf
from sentence_transformers import SentenceTransformer 
from .evaluator import client 

# Load the vector brain (Local processing)
model = SentenceTransformer('all-MiniLM-L6-v2')

@shared_task(rate_limit='5/m')
def process_resume_task(resume_id):
    from .models import Resume
    
    try:
        resume = Resume.objects.get(id=resume_id)
        
        # 1. Extract the raw text from PDF
        text = extract_text_from_pdf(resume.file.path)
        
        if text:
            resume.raw_text = text
            
            # 2. Generate Semantic Embedding (Local)
            # This turns the text into 384 numbers for search
            embedding_vector = model.encode(text).tolist()
            resume.embedding = embedding_vector
            
            # 3. FAST Metadata Extraction (Llama 3.1 8B)
            # We use the smaller model because it's fast and 8B is plenty smart
            # to find a name and an email address.
            extraction_prompt = f"""
            Extract the candidate's full name and email from the following resume text.
            Return ONLY a JSON object with 'name' and 'email' as keys.
            
            Text: {text[:1000]} 
            """

            # We only send the first 1000 characters to save time/tokens
            ai_response = client.chat.completions.create(
                messages=[{"role": "user", "content": extraction_prompt}],
                model="llama-3.1-8b-instant", # The "Fast" model
                response_format={"type": "json_object"}
            )
            
            # Parse the JSON from the AI
            data = json.loads(ai_response.choices[0].message.content)
            
            # 4. Save everything to the database
            resume.candidate_name = data.get('name', 'Unknown Candidate')
            resume.candidate_email = data.get('email', '')
            resume.save()
            
            return f"Successfully processed: {resume.candidate_name}"
            
    except Exception as e:
        return f"Error: {str(e)}"