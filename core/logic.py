from sentence_transformers import SentenceTransformer
from pgvector.django import CosineDistance
from .models import Resume

model = SentenceTransformer('all-MiniLM-L6-v2')

# Add 'limit' parameter with a default of 5
def search_candidates(job_description_text, limit=5):
    # 1. Vectorize the search query
    query_vector = model.encode(job_description_text).tolist()

    # 2. Find matches and SLICE the results based on the limit
    results = Resume.objects.annotate(
        distance=CosineDistance('embedding', query_vector)
    ).order_by('distance')[:limit] # <--- This is the magic line

    return results