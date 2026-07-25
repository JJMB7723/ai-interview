import google.generativeai as genai
import os
import json

def generate_interview_questions(skills, experience_level, stack, num_questions=5):
    """
    Tailors interview questions based on the candidate's active resume skills,
    experience level, and selected stack.
    """
    api_key = os.getenv('GEMINI_API_KEY')
    if not api_key or api_key == 'your_gemini_api_key_here':
        # Default mock questions fallback
        return [
            f"Can you explain your experience building applications with the {stack} stack?",
            f"What design patterns or architectural structures do you find most useful for {experience_level} developers?",
            f"Given your background in {skills}, how would you implement secure endpoints in this tech stack?",
            f"How do you handle background operations, caching, or asynchronous processes in {stack}?",
            "Can you describe a complex debugging scenario from a past project and how you resolved it?"
        ][:num_questions]

    genai.configure(api_key=api_key)
    model = genai.GenerativeModel('gemini-1.5-flash')
    
    prompt = f"""
    You are an expert technical recruiter. Generate exactly {num_questions} technical interview questions.
    The questions must be highly relevant and tailored to the following candidate profile:
    - Technology Stack: {stack}
    - Experience Level: {experience_level}
    - Candidate Skills: {skills}

    Return the output ONLY as a valid JSON array of strings, where each string is an interview question.
    Do NOT wrap in any extra markdown text besides the JSON itself.
    """
    try:
        response = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        questions = json.loads(response.text)
        if isinstance(questions, list) and len(questions) > 0:
            return questions
    except Exception as e:
        print(f"Error generating interview questions from Gemini: {e}")
        
    return [
        f"Explain the core components of the {stack} stack.",
        "How do you manage authentication and authorization in a production app?",
        "Describe how you optimize database query execution times.",
        "What are the best practices for handling exceptions in your experience?",
        "Describe a major system challenge you worked on and your individual role in solving it."
    ][:num_questions]

def evaluate_interview_answer(question, answer):
    """
    Evaluates a candidate's answer to a specific question, generating a score, feedback,
    and a confidence score based on the response content.
    """
    api_key = os.getenv('GEMINI_API_KEY')
    if not api_key or api_key == 'your_gemini_api_key_here':
        # Fallback scoring rules
        score = 80 if len(answer) > 20 else 40
        return {
            "evaluation_score": score,
            "evaluation_feedback": "Answer provides a baseline explanation. Adding concrete design patterns or code structures would enhance technical depth.",
            "confidence_score": 75 if score >= 80 else 50
        }

    genai.configure(api_key=api_key)
    model = genai.GenerativeModel('gemini-1.5-flash')
    
    prompt = f"""
    You are a technical interviewer. Evaluate the candidate's answer to this question:
    
    Question: {question}
    Candidate Answer: {answer}
    
    Generate exactly a valid JSON object matching this structure:
    {{
      "evaluation_score": 85,
      "evaluation_feedback": "Concise review of correctness, what was answered well, and what key concepts were missing.",
      "confidence_score": 80
    }}
    
    Where "evaluation_score" and "confidence_score" must be integers between 0 and 100.
    """
    try:
        response = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        return json.loads(response.text)
    except Exception as e:
        print(f"Error evaluating answer from Gemini: {e}")
        return {
            "evaluation_score": 50,
            "evaluation_feedback": f"AI evaluation bypassed due to communication error: {str(e)}",
            "confidence_score": 50
        }

def evaluate_overall_session(questions_evaluations):
    """
    Summarizes the entire mock interview session based on question-by-question evaluations,
    producing overall feedback, score, and key development areas.
    """
    if not questions_evaluations:
        return {
            "overall_score": 0,
            "feedback": "No answers were submitted.",
            "confidence_rating": "Low",
            "improvement_areas": ["N/A"]
        }
        
    scores = [q['evaluation_score'] for q in questions_evaluations]
    confidences = [q['confidence_score'] for q in questions_evaluations]
    
    avg_score = int(sum(scores) / len(scores))
    avg_conf = int(sum(confidences) / len(confidences))
    
    confidence_rating = "Low"
    if avg_conf >= 75:
        confidence_rating = "High"
    elif avg_conf >= 50:
        confidence_rating = "Medium"

    api_key = os.getenv('GEMINI_API_KEY')
    if not api_key or api_key == 'your_gemini_api_key_here':
        return {
            "overall_score": avg_score,
            "feedback": f"Successfully completed mock interview. Candidate achieved an average technical score of {avg_score}%. Demonstrates solid baseline engineering skills.",
            "confidence_rating": confidence_rating,
            "improvement_areas": [
                "Incorporate more industry terminology in explanations",
                "Flesh out answers with database indexing and query tuning highlights"
            ]
        }

    genai.configure(api_key=api_key)
    model = genai.GenerativeModel('gemini-1.5-flash')
    
    session_summary = ""
    for idx, item in enumerate(questions_evaluations):
        session_summary += f"\nQ{idx+1}: {item['question']}\nA{idx+1}: {item['answer']}\nScore: {item['evaluation_score']}\nFeedback: {item['evaluation_feedback']}\n"
        
    prompt = f"""
    You are an expert recruiter summarizing a candidate's mock interview performance.
    Analyze this transcript of questions, answers, and evaluation notes:
    {session_summary}
    
    Generate exactly a valid JSON object matching this structure:
    {{
      "feedback": "Detailed summary paragraph of candidate's technical strengths and performance.",
      "improvement_areas": ["Topic/Skill 1 needing improvement", "Topic/Skill 2 needing improvement", ...]
    }}
    """
    try:
        response = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        data = json.loads(response.text)
        return {
            "overall_score": avg_score,
            "feedback": data.get("feedback", f"Interview completed with an overall score of {avg_score}%."),
            "confidence_rating": confidence_rating,
            "improvement_areas": data.get("improvement_areas", ["Preparation on specific framework internals"])
        }
    except Exception as e:
        print(f"Error compiling session evaluation: {e}")
        return {
            "overall_score": avg_score,
            "feedback": f"Interview session completed. Overall score: {avg_score}%.",
            "confidence_rating": confidence_rating,
            "improvement_areas": ["Technical articulation", "API schema design"]
        }
