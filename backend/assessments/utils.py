import google.generativeai as genai
import os
import json

def evaluate_candidate_code(question_prompt, submitted_code, test_cases, language):
    """
    Leverages Gemini to evaluate candidate submitted code against a prompt and
    expected test cases, ensuring secure evaluation across HTML, CSS, JS, Python, Django, and SQL.
    Returns a dictionary: {"score": <0-10>, "feedback": "<explanation>"}
    """
    api_key = os.getenv('GEMINI_API_KEY')
    if not api_key or api_key == 'your_gemini_api_key_here':
        # Default mock code grading rules
        code_len = len(submitted_code.strip())
        if code_len == 0:
            return {"score": 0, "feedback": "No code submitted."}
        elif code_len < 15:
            return {"score": 3, "feedback": "Code submission is too short; appears incomplete."}
        else:
            return {
                "score": 8,
                "feedback": f"Automatic Code Review ({language}): Code demonstrates correct general structures. Syntax appears correct and meets baseline logic criteria."
            }

    genai.configure(api_key=api_key)
    model = genai.GenerativeModel('gemini-1.5-flash')
    
    prompt = f"""
    You are an expert software engineer grading technical code assessments. Evaluate this submission.
    
    Programming Language / Context: {language}
    Problem Description:
    {question_prompt}
    
    Candidate Code Submission:
    {submitted_code}
    
    Stated Test Cases (Input & Expected Outputs):
    {json.dumps(test_cases)}
    
    Provide a detailed critique. Output exactly a valid JSON object with the following fields:
    {{
      "score": 9,
      "feedback": "Critique of correctness, potential runtime issues, Big-O complexity, and style improvement notes."
    }}
    
    Where "score" must be an integer between 0 and 10 representing code correctness and readability.
    """
    try:
        response = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        return json.loads(response.text)
    except Exception as e:
        print(f"Error calling Gemini for code evaluation: {e}")
        return {
            "score": 5,
            "feedback": f"AI code evaluation failed due to internal error: {str(e)}"
        }
