import google.generativeai as genai
import os
from typing import List, Dict, Any

class ScreeningAgent:
    def __init__(self):
        genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))
        self.model = genai.GenerativeModel('gemini-2.0-flash-exp')
        self.conversation_history = []
    
    async def generate_screening_questions(self, position: str, experience_level: str = "mid") -> List[Dict[str, Any]]:
        """Generate dynamic screening questions based on position"""
        
        prompt = f"""
        You are an AI recruiter for TechNova Solutions. Generate 10 comprehensive screening questions for a {position} position (experience level: {experience_level}).

        Mix different types of questions:
        1. Personal information (name, contact)
        2. Experience and background
        3. Technical skills
        4. Problem-solving scenarios
        5. Cultural fit
        6. Availability and expectations

        Return the questions in this exact JSON format:
        [
            {{
                "id": 1,
                "question": "What's your full name?",
                "type": "text",
                "category": "personal"
            }},
            {{
                "id": 2,
                "question": "How many years of programming experience do you have?",
                "type": "experience",
                "category": "technical"
            }}
        ]

        Types can be: "text", "experience", "multiple", "scenario"
        Categories can be: "personal", "technical", "cultural", "logistics"
        """
        
        try:
            response = self.model.generate_content(prompt)
            # Parse JSON response
            import json
            questions = json.loads(response.text)
            return questions
        except Exception as e:
            print(f"Error generating questions: {e}")
            # Fallback to default questions
            return self._get_default_questions()
    
    async def evaluate_answer(self, question: str, answer: str, context: Dict[str, Any] = None) -> Dict[str, Any]:
        """Evaluate candidate's answer using AI"""
        
        prompt = f"""
        You are an AI recruiter evaluating a candidate's answer. 

        Question: {question}
        Answer: {answer}
        
        Evaluate this answer on a scale of 1-10 considering:
        - Relevance and completeness
        - Technical accuracy (if applicable)
        - Communication clarity
        - Professional tone

        Also generate a follow-up question if needed.

        Return in JSON format:
        {{
            "score": 8,
            "feedback": "Good technical knowledge demonstrated",
            "follow_up": "Can you give a specific example?",
            "needs_follow_up": true
        }}
        """
        
        try:
            response = self.model.generate_content(prompt)
            import json
            evaluation = json.loads(response.text)
            return evaluation
        except Exception as e:
            print(f"Error evaluating answer: {e}")
            return {"score": 5, "feedback": "Answer received", "needs_follow_up": False}
    
    async def generate_dynamic_question(self, conversation_context: List[Dict[str, Any]], position: str) -> str:
        """Generate a follow-up question based on conversation context"""
        
        context_summary = "\n".join([
            f"Q: {item['question']}\nA: {item['answer']}" 
            for item in conversation_context[-3:]  # Last 3 Q&As
        ])
        
        prompt = f"""
        Based on this conversation with a candidate for {position} position:

        {context_summary}

        Generate the next most relevant question to ask. Make it:
        - Natural and conversational
        - Relevant to their previous answers
        - Appropriate for the position
        - Professional but friendly

        Return just the question text, no JSON.
        """
        
        try:
            response = self.model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            print(f"Error generating dynamic question: {e}")
            return "Tell me more about your experience with software development."
    
    async def calculate_overall_score(self, all_answers: List[Dict[str, Any]], position: str) -> Dict[str, Any]:
        """Calculate final candidate score based on all answers"""
        
        answers_summary = "\n".join([
            f"Q: {item['question']}\nA: {item['answer']}\nScore: {item.get('score', 5)}/10"
            for item in all_answers
        ])
        
        prompt = f"""
        Evaluate this candidate for {position} position based on their screening interview:

        {answers_summary}

        Calculate:
        1. Overall score (0-100)
        2. Strengths
        3. Areas for improvement
        4. Recommendation (hire/not hire)
        5. Interview readiness

        Return in JSON format:
        {{
            "overall_score": 75,
            "strengths": ["Good technical knowledge", "Clear communication"],
            "improvements": ["More experience needed in X"],
            "recommendation": "hire",
            "interview_ready": true,
            "summary": "Strong candidate with good potential"
        }}
        """
        
        try:
            response = self.model.generate_content(prompt)
            import json
            evaluation = json.loads(response.text)
            return evaluation
        except Exception as e:
            print(f"Error calculating score: {e}")
            return {
                "overall_score": 70,
                "recommendation": "hire",
                "interview_ready": True,
                "summary": "Candidate evaluation completed"
            }
    
    def _get_default_questions(self) -> List[Dict[str, Any]]:
        """Fallback default questions"""
        return [
            {"id": 1, "question": "What's your full name?", "type": "text", "category": "personal"},
            {"id": 2, "question": "What's your phone number?", "type": "text", "category": "personal"},
            {"id": 3, "question": "What's your email address?", "type": "text", "category": "personal"},
            {"id": 4, "question": "How many years of programming experience do you have?", "type": "experience", "category": "technical"},
            {"id": 5, "question": "Which programming languages are you proficient in?", "type": "text", "category": "technical"},
            {"id": 6, "question": "Have you worked with any JavaScript frameworks?", "type": "text", "category": "technical"},
            {"id": 7, "question": "Do you have experience with databases?", "type": "text", "category": "technical"},
            {"id": 8, "question": "Are you available for full-time work?", "type": "multiple", "category": "logistics"},
            {"id": 9, "question": "What's your expected salary range?", "type": "text", "category": "logistics"},
            {"id": 10, "question": "Why do you want to work at TechNova Solutions?", "type": "text", "category": "cultural"}
        ]
