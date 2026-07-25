from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from .models import Resume
from .serializers import ResumeSerializer
from candidates.models import Candidate
from .utils import extract_text_from_pdf, analyze_resume_text
from accounts.permissions import IsCandidateUser

class ResumeViewSet(viewsets.ModelViewSet):
    queryset = Resume.objects.all().order_by('-id')
    serializer_class = ResumeSerializer

    def get_permissions(self):
        if self.action in ['create']:
            self.permission_classes = [IsCandidateUser]
        else:
            self.permission_classes = [permissions.IsAuthenticated]
        return super().get_permissions()

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated:
            if user.role in ['HR', 'ADMIN']:
                return Resume.objects.all().order_by('-id')
            
            # Candidates can only see their own resumes
            try:
                candidate = user.candidate_profile
                return Resume.objects.filter(candidate=candidate).order_by('-id')
            except Candidate.DoesNotExist:
                return Resume.objects.none()
        return Resume.objects.none()

    def perform_create(self, serializer):
        user = self.request.user
        candidate = user.candidate_profile
        
        uploaded_file = self.request.FILES.get('file')
        extracted_text = ""
        if uploaded_file:
            # Parse text from file in memory
            extracted_text = extract_text_from_pdf(uploaded_file)
            
        # Send text to Gemini API for parsing and evaluation
        ai_analysis = analyze_resume_text(extracted_text)
        
        # Enforce single active resume rule
        is_active = self.request.data.get('is_active', 'true').lower() == 'true'
        if is_active:
            Resume.objects.filter(candidate=candidate, is_active=True).update(is_active=False)

        # Merge identified skills into the Candidate profile if empty
        skills_list = ai_analysis.get('skills_identified', [])
        if skills_list and not candidate.skills:
            candidate.skills = ", ".join(skills_list)
            candidate.save()

        # Save serializer with extracted values
        serializer.save(
            candidate=candidate,
            extracted_text=extracted_text,
            skills_identified=skills_list,
            strengths=ai_analysis.get('strengths', []),
            weaknesses=ai_analysis.get('weaknesses', []),
            suggestions=ai_analysis.get('suggestions', []),
            recommended_roles=ai_analysis.get('recommended_roles', []),
            ats_score=ai_analysis.get('ats_score', 0),
            is_active=is_active
        )
