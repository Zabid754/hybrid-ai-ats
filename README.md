# Hybrid AI Talent Screener 

A high-scale Applicant Tracking System built with a **Hybrid AI architecture**. It uses lightning-fast Vector search for ranking and high-intelligence LLMs for reasoning.

##  Architecture
- **Semantic Engine:** PostgreSQL + `pgvector` + HuggingFace Embeddings.
- **LLM Reasoning:** Groq API (Llama 3.3 70B) for deep candidate analysis.
- **Background Pipeline:** Celery & Redis for asynchronous PDF parsing and 8B model metadata extraction.
- **Frontend:** React (Vite) + Tailwind CSS v4 with custom Upay branding.

##  Infrastructure
- Fully Dockerized environment.
- Rate-limited task processing to handle bulk uploads (50+ CVs) on free-tier APIs.
- Polling-based real-time status updates via Redis.