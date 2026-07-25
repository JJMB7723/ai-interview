import PyPDF2
import google.generativeai as genai
import os
import json

def extract_text_from_pdf(pdf_file):
    """
    Extracts text from a PDF file using PyPDF2.
    """
    try:
        reader = PyPDF2.PdfReader(pdf_file)
        text = ""
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
        return text.strip()
    except Exception as e:
        print(f"Error extracting text from PDF: {e}")
        return ""

def analyze_resume_text(text):
    """
    Sends the extracted resume text to Gemini API for analysis
    and returns a parsed dictionary with skills, strengths, weaknesses,
    suggestions, recommended roles, and an ATS score.
    """
    api_key = os.getenv('GEMINI_API_KEY')
    if not api_key or api_key == 'your_gemini_api_key_here':
        # Return fallback dummy mock data if key is not configured
        return {
            "skills_identified": ["Python", "Django REST Framework", "MySQL", "React.js", "Tailwind CSS", "Git"],
            "strengths": [
                "Full-stack development experience utilizing modern frontend and backend frameworks",
                "Strong database normalization and design skills"
            ],
            "weaknesses": [
                "Lacks explicit mention of unit testing frameworks (e.g., PyTest, Jest)",
                "No cloud deployment experience listed on the resume"
            ],
            "suggestions": [
                "Include concrete projects where testing frameworks were utilized",
                "Mention hosting or deployment details on Cloud platforms (AWS, GCP, Heroku)"
            ],
            "recommended_roles": ["Full Stack Engineer", "Backend Developer", "Software Engineer"],
            "ats_score": 82
        }
        
    genai.configure(api_key=api_key)
    
    # Initialize the generative model
    # Gemini 1.5 Flash is ideal for fast text analysis
    model = genai.GenerativeModel('gemini-1.5-flash')
    
    prompt = f"""
    You are an expert AI recruiter and ATS (Applicant Tracking System) optimizer.
    Analyze the following resume text and extract key highlights. You must return a structured JSON response matching the specifications below.
    
    Required JSON structure:
    {{
      "skills_identified": ["skill1", "skill2", ...],
      "strengths": ["strength1", "strength2", ...],
      "weaknesses": ["weakness1", "weakness2", ...],
      "suggestions": ["suggestion1", "suggestion2", ...],
      "recommended_roles": ["role1", "role2", ...],
      "ats_score": 85
    }}
    
    Where "ats_score" must be an integer between 0 and 100 based on the formatting, layout readability, clear headings, and skills density in relation to general industry standards.

    Resume Text:
    {text}
    """
    
    try:
        response = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        
        # Load and parse the returned JSON content
        data = json.loads(response.text)
        return data
    except Exception as e:
        print(f"Error communicating with Gemini API: {e}")
        # Return a structured error response fallback
        return {
            "skills_identified": ["Error parsing resume skills"],
            "strengths": ["Could not perform AI analysis due to API communication issue"],
            "weaknesses": [str(e)],
            "suggestions": ["Please verify the backend GEMINI_API_KEY configuration and check network connection"],
            "recommended_roles": ["N/A"],
            "ats_score": 0
        }
