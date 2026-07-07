import os
from groq import Groq

# This pulls the key you just saved in .env
client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

def evaluate_resume_with_llm(job_description, resume_text):
    # This prompt tells the AI how to act like a professional recruiter
    prompt = f"""
    Compare the following Resume with the Job Description.
    
    Job Description:
    {job_description}
    
    Resume Text:
    {resume_text}
    
    Return a JSON response with:
    1. "fit_summary": (2 sentences max)
    2. "top_skills_matched": (List of 3 skills)
    3. "missing_requirements": (List of 3 gaps)
    4. "hiring_verdict": (One of: Highly Recommended, Potential Match, or Not a Fit)
    """

    try:
        completion = client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama-3.3-70b-versatile",
            response_format={"type": "json_object"} # Important: Forces AI to return JSON
        )
        return completion.choices[0].message.content
    except Exception as e:
        return f'{{"error": "{str(e)}"}}'