from django.db import models
from django.db.models.signals import post_save
from django.dispatch import receiver
from pgvector.django import VectorField 

# Create your models here.

class Resume(models.Model):
    # The actual PDF file
    file = models.FileField(upload_to='resumes/')
    
    # These will be filled by the AI worker later
    candidate_name = models.CharField(max_length=255, blank=True, null=True)
    candidate_email = models.EmailField(max_length=255, blank=True, null=True)
    raw_text = models.TextField(blank=True, null=True)
    embedding = VectorField(dimensions=384, blank=True, null=True)
    
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Resume {self.id} - {self.candidate_name or 'New'}"
    




