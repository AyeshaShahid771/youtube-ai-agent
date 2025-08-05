from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from pydantic import BaseModel
from typing import Dict, Any, List
import asyncio
import json
from utils.resume_parser import parse_resume_with_affinda, get_affinda_score
from utils.calendar import schedule_interview
from utils.twilio_utils import send_notification
from agents.screening_agent import ScreeningAgent

router = APIRouter()

class ScreeningAnswers(BaseModel):
    answers: Dict[int, str]
    candidate_info: Dict[str, Any]

@router.get("/available-jobs")
async def get_available_jobs():
    """Get list of all available job positions"""
    try:
        from utils.ats_scoring import get_available_jobs
        jobs = get_available_jobs()
        
        return {
            "success": True,
            "jobs": jobs
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching jobs: {str(e)}")

@router.post("/process-application")
async def process_application(
    answers: ScreeningAnswers,
    resume: UploadFile = File(...),
    job_type: str = Form("intern")
):
    """Process job application with AI screening and job-specific ATS scoring"""
    
    try:
        # Save uploaded resume temporarily
        resume_content = await resume.read()
        
        # Parse resume with Affinda
        parsed_resume = await parse_resume_with_affinda(resume_content, resume.filename)
        
        # Get job-specific description
        from utils.ats_scoring import get_job_description
        job_description = get_job_description(job_type)
        
        # Get job-specific ATS score
        ats_score = await get_affinda_score(parsed_resume, job_description, job_type)
        
        # Use AI screening agent to evaluate answers
        screening_agent = ScreeningAgent()
        
        # Convert answers to format expected by AI agent
        answer_items = []
        for answer_id, answer_text in answers.answers.items():
            answer_items.append({
                "question": f"Question {answer_id}",
                "answer": answer_text,
                "id": answer_id
            })
        
        # Get AI evaluation
        ai_evaluation = await screening_agent.calculate_overall_score(
            answer_items, 
            "Software Developer"
        )
        
        # Combine ATS score with AI screening score
        screening_score = ai_evaluation.get("overall_score", 70)
        overall_score = int((ats_score * 0.6) + (screening_score * 0.4))
        
        # Determine if candidate passes
        passed = overall_score >= 80 and ai_evaluation.get("recommendation") == "hire"
        
        # If passed, schedule interview
        if passed:
            candidate_email = answers.candidate_info.get('email')
            candidate_name = answers.candidate_info.get('name')
            
            if candidate_email and candidate_name:
                # Schedule interview
                meeting_link = await schedule_interview(
                    candidate_email, 
                    candidate_name,
                    "Software Developer Interview"
                )
                
                # Send notification
                await send_notification(
                    candidate_email,
                    f"Congratulations {candidate_name}! You are selected for an interview.",
                    "Interview Invitation - TechNova Solutions"
                )
        
        return {
            "success": True,
            "ats_score": overall_score,
            "passed": passed,
            "ai_evaluation": ai_evaluation,
            "resume_analysis": parsed_resume.get('summary', {}),
            "next_steps": "Interview scheduled" if passed else "Thank you for applying"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing application: {str(e)}")

@router.get("/screening-questions/{position}")
async def get_screening_questions(position: str, experience_level: str = "mid"):
    """Get AI-generated screening questions for a position"""
    
    try:
        screening_agent = ScreeningAgent()
        questions = await screening_agent.generate_screening_questions(position, experience_level)
        
        return {
            "success": True,
            "questions": questions,
            "position": position,
            "experience_level": experience_level
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating questions: {str(e)}")

@router.post("/evaluate-answer")
async def evaluate_answer(request: Dict[str, Any]):
    """Evaluate a single answer using AI"""
    
    try:
        screening_agent = ScreeningAgent()
        evaluation = await screening_agent.evaluate_answer(
            request.get("question", ""),
            request.get("answer", ""),
            request.get("context", {})
        )
        
        return {
            "success": True,
            "evaluation": evaluation
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error evaluating answer: {str(e)}")

def calculate_screening_score(answers: Dict[int, str]) -> int:
    """Calculate score based on screening answers (backup method)"""
    score = 0
    total_questions = 10
    
    # Basic completion score
    completion_rate = len(answers) / total_questions
    score += completion_rate * 50
    
    # Keyword-based scoring for technical questions
    technical_keywords = [
        'javascript', 'python', 'react', 'node', 'sql', 'api',
        'database', 'frontend', 'backend', 'fullstack', 'typescript'
    ]
    
    for answer in answers.values():
        answer_lower = answer.lower()
        keyword_matches = sum(1 for keyword in technical_keywords if keyword in answer_lower)
        score += min(keyword_matches * 5, 25)  # Max 25 points for technical keywords
    
    # Experience-based scoring
    for answer in answers.values():
        if any(exp in answer.lower() for exp in ['years', 'year', 'experience']):
            try:
                # Extract years of experience
                words = answer.split()
                for i, word in enumerate(words):
                    if word.isdigit():
                        years = int(word)
                        if years >= 3:
                            score += 25
                        elif years >= 1:
                            score += 15
                        break
            except:
                pass
    
    return min(int(score), 100)

@router.get("/application-status/{application_id}")
async def get_application_status(application_id: str):
    """Get status of job application"""
    # This would typically fetch from database
    return {
        "application_id": application_id,
        "status": "processed",
        "score": 85,
        "passed": True
    }
