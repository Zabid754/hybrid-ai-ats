"""
URL configuration for backend project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""

from django.contrib import admin
from django.urls import path
from django.conf import settings
from django.conf.urls.static import static
from core.views import CandidateMatchView, ResumeUploadView, TaskStatusView, AllResumesView, DeleteResumeView, BulkDeleteResumesView


urlpatterns = [
    path("admin/", admin.site.urls),
    path('api/search/', CandidateMatchView.as_view(), name='search'),
    path('api/upload/', ResumeUploadView.as_view(), name='resume-upload'),
    path('api/status/<str:task_id>/', TaskStatusView.as_view(), name='task-status'),
    path('api/resumes/', AllResumesView.as_view(), name='all-resumes'),
    path('api/resumes/<int:pk>/', DeleteResumeView.as_view(), name='delete-resume'),
    path('api/resumes/bulk-delete/', BulkDeleteResumesView.as_view(), name='bulk-delete'),
]

# This is what allows you to click and open the PDF resume
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)