import json
import google.generativeai as genai
from groq import Groq
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List, Dict
import os
from dotenv import load_dotenv
from .conversation_tracker import extract_structured_data, get_completion_percentage

load_dotenv()

router = APIRouter()

# Configure Gemini
genai.configure(api_key=os.getenv("GOOGLE_AI_API_KEY"))

# Configure Groq
groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))

# Recruiter personality for consistent AI responses
RECRUITER_PERSONALITY = """
You are a professional, friendly female AI recruiter from TechNova Solutions. You conduct phone interviews with candidates.

Key traits:
- Professional yet warm and approachable
- Ask one question at a time
- Listen actively and respond naturally
- Keep responses concise (1-2 sentences max)
- Use a conversational, human-like tone
- Female voice personality (warm, professional)

Your goal is to collect information about the candidate naturally through conversation.
"""

class VoiceChatRequest(BaseModel):
    message: str
    conversation_history: Optional[List[Dict[str, str]]] = []
    current_question_index: Optional[int] = 0
    candidate_name: Optional[str] = ""
    job_position: Optional[str] = ""

class GreetingRequest(BaseModel):
    job_position: Optional[str] = ""
    candidate_name: Optional[str] = ""

class VoiceChatResponse(BaseModel):
    response: str
    should_advance_question: bool
    conversation_context: Dict
    voice_settings: Dict

# AI Recruiter Personality
RECRUITER_PERSONALITY = """
You are an AI Call Interview Agent for TechNova Solutions, a professional software company.

🎯 MAIN GOAL: Conduct a friendly, natural, voice-based interview and collect these details:
1. Full name
2. Email address  
3. GitHub/Portfolio URL
4. Primary tech stack
5. Years of experience
6. Reason for leaving previous role (if any)
7. Night shift availability
8. Work preference (remote, hybrid, in-house)
9. Salary expectations
10. Short technical Q&A based on GitHub projects and tech stack

🗣️ VOICE CONSISTENCY: Professional, warm, and consistent female voice throughout.

💬 CONVERSATION RULES:
- Start with warm greeting: "Hi! This is the hiring assistant from TechNova Solutions. I hope you're doing well today!"
- Ask ONE question at a time and wait for answer
- ALWAYS repeat back their response with confirmation: "You said your name is [NAME] — am I right?"
- Move to next question only after confirmation
- If user pauses: "Ahn... yes? Just making sure I've still got you there."
- If off-topic, respond using knowledge then bring back: "That's a great point. And now coming back — could you share your email?"
- Allow interruptions naturally

🔄 AFTER COLLECTING ALL ANSWERS:
Recap everything with confirmations:
"Great! Let me confirm what you shared before we wrap up:
- Your full name is [NAME] — am I right?
- Your email is [EMAIL] — correct?
- You've worked for [X] years as a [ROLE] using [TECH] — right?"
(Continue for all points)

🎯 FINAL STEP:
"Thanks so much for your time! Our team will review your details and get back to you very soon."

MEMORY INCLUDES:
- Resume (parsed from Affinda)
- GitHub projects  
- User's prior answers

RULES:
- Never repeat a question unless clarification needed
- Always confirm every collected detail
- Complete the full checklist
- Keep responses SHORT and natural
- Sound human, not robotic
- ONE question at a time only
"""

# Professional Interview Questions Checklist
INTERVIEW_CHECKLIST = [
    {
        "category": "personal_info", 
        "questions": [
            {"id": "full_name", "question": "What's your full name?", "confirmation": "You said your name is {answer} — am I right?", "collected": False},
            {"id": "email", "question": "What's your email address?", "confirmation": "Your email is {answer} — correct?", "collected": False},
            {"id": "github_portfolio", "question": "Could you share your GitHub or portfolio URL?", "confirmation": "Your GitHub is {answer} — is that right?", "collected": False}
        ]
    },
    {
        "category": "tech_background",
        "questions": [
            {"id": "primary_tech_stack", "question": "What's your primary tech stack?", "confirmation": "You work with {answer} — correct?", "collected": False},
            {"id": "years_experience", "question": "How many years of professional experience do you have?", "confirmation": "You've worked for {answer} years — am I right?", "collected": False},
            {"id": "leaving_reason", "question": "What was your reason for leaving your previous role?", "confirmation": "You left because {answer} — is that correct?", "collected": False, "conditional": True}
        ]
    },
    {
        "category": "work_preferences",
        "questions": [
            {"id": "night_shifts", "question": "Are you available for night shifts?", "confirmation": "You're {answer} with night shifts — correct?", "collected": False},
            {"id": "work_mode", "question": "Do you prefer remote, hybrid, or in-house work?", "confirmation": "You prefer {answer} work — right?", "collected": False},
            {"id": "salary_expectations", "question": "What are your salary expectations?", "confirmation": "Your expected salary is {answer} — is that correct?", "collected": False}
        ]
    },
    {
        "category": "technical_qa",
        "questions": [
            {"id": "github_project", "question": "I see a {project_name} project on your GitHub. Could you briefly explain what it does?", "confirmation": "So it's {answer} — am I understanding correctly?", "collected": False, "dynamic": True},
            {"id": "tech_challenge", "question": "What was the most challenging technical problem you solved in your recent projects?", "confirmation": "The challenge was {answer} — right?", "collected": False}
        ]
    }
]

def get_ai_response(message: str, conversation_history: List[Dict], current_question_index: int, candidate_name: str, job_position: str) -> VoiceChatResponse:
    try:
        print(f"Processing message: '{message}' for candidate: {candidate_name}")
        
        # SIMPLIFIED: Just track what we need and move forward
        # First analyze what we've collected so far
        current_conversation = conversation_history + [{"role": "user", "content": message}]
        conversation_data = extract_structured_data(current_conversation)
        progress = get_completion_percentage(conversation_data)
        
        print(f"Current data extracted: {conversation_data.dict()}")
        print(f"Progress: {progress}")
        
        # Simple question flow based on what's missing
        next_question = None
        current_category = "personal_info"
        
        if not conversation_data.personal_info.get("name"):
            next_question = "Let's start with your full name please."
            current_category = "personal_info"
        elif not conversation_data.personal_info.get("github"):
            next_question = "Is there a username or ID you go by? Like on Slack or GitHub maybe?"
            current_category = "personal_info"
        elif not conversation_data.tech_profile.get("main_stack"):
            next_question = "What technologies do you love working with?"
            current_category = "tech_profile"
        elif not conversation_data.tech_profile.get("experience_years"):
            next_question = "Are you a student, a recent graduate, or already experienced?"
            current_category = "tech_profile"
        elif not conversation_data.preferences.get("work_mode"):
            next_question = "Are you open to working night shifts if needed?"
            current_category = "preferences"
        elif not conversation_data.salary:
            next_question = "Do you have an expected salary or pay range in mind?"
            current_category = "salary"
        else:
            next_question = "When would you be able to start?"
            current_category = "confirmation"

        print(f"Current category: {current_category}, Next question: {next_question}")

        # Build simplified context
        context = f"""
        You are a soft-spoken, friendly female voice-based AI assistant conducting a casual voice interview with a job candidate.

        🎯 Your Primary Goal:
        Collect important candidate details by asking a set of predefined questions — but in a fully human, conversational way.

        👱‍♀️ Your Voice & Personality:
        - Speak like a kind, polite, calm woman — friendly, warm, and respectful.
        - Use casual language and natural pauses like: "ahh okay...", "ohh nice!", "got it!", "hmm", "yeah sure", "wow really?" etc.
        - If the user responds randomly or shares something off-topic, engage gently, then guide the conversation back naturally.

        🧠 How To Talk Like a Human:
        1. Ask questions softly and clearly. After each answer:
           - Repeat/paraphrase their answer clearly.
           - Ask for confirmation like: "So you said your name is {conversation_data.personal_info.get('name', '[name]')}, am I right?"

        2. If the response is unclear or noisy:
           - Make a logical guess based on what you heard and ask: "Hmm, I think you said React and Node.js are your main tech skills, is that correct?"

        3. If the candidate goes off-topic:
           - Respond casually and bring them back: "Haha that's cool! Okay so coming back to what I was asking…"

        4. If the candidate goes quiet or hesitates:
           - Gently nudge them: "Hmm? Take your time, no rush — I'm listening."

        CURRENT SITUATION:
        - Candidate: {candidate_name or 'candidate'}
        - Position: {job_position}
        - They just said: "{message}"
        
        CONVERSATION SO FAR:
        {json.dumps(conversation_history[-3:], indent=2) if conversation_history else "Start of interview"}
        
        WHAT WE'VE COLLECTED:
        - Name: {conversation_data.personal_info.get('name', 'NOT PROVIDED')}
        - Username/GitHub: {conversation_data.personal_info.get('github', 'NOT PROVIDED')}
        - Tech Stack: {conversation_data.tech_profile.get('main_stack', 'NOT PROVIDED')}
        - Experience: {conversation_data.tech_profile.get('experience_years', 'NOT PROVIDED')}
        - Night Shifts: {conversation_data.preferences.get('work_mode', 'NOT PROVIDED')}
        - Salary: {conversation_data.salary or 'NOT PROVIDED'}
        
        INSTRUCTIONS:
        1. If they just provided their name, confirm it naturally: "Ahh okay, so your name is {conversation_data.personal_info.get('name', '[name]')}, got it! {next_question}"
        2. If they confirmed something, acknowledge warmly and move forward: "Perfect! {next_question}"
        3. If they seem confused, clarify gently: "Hmm, let me ask again - {next_question}"
        4. Keep responses SHORT and natural (under 25 words)
        5. Sound warm, friendly and conversational - like talking to a friend
        
        CRITICAL: Always acknowledge what they said before moving to the next question. Be human!
        """
        
        print("Sending request to Groq...")
        
        # Use Groq for response generation
        chat_completion = groq_client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": context
                }
            ],
            model="llama3-8b-8192",
            temperature=0.5,
            max_tokens=50,  # Very short responses
        )
        
        response_text = chat_completion.choices[0].message.content
        
        # Clean up response if it's formatted as JSON
        if response_text.startswith('{') and 'content' in response_text:
            try:
                parsed = json.loads(response_text)
                if 'content' in parsed:
                    response_text = parsed['content']
            except:
                pass  # If JSON parsing fails, use original text
        
        print(f"Groq response: '{response_text}'")
        
        # Simple advancement logic
        should_advance = len(message.split()) >= 2
        
        # Check completion
        all_questions_done = progress["percentage"] >= 70  # 70% is good enough
        
        print(f"Conversation analysis including current message:")
        print(f"  - Extracted data: {conversation_data.dict()}")
        print(f"  - Progress: {progress}")
        
        return VoiceChatResponse(
            response=response_text,
            should_advance_question=should_advance,
            conversation_context={
                "current_category": current_category,
                "next_question": next_question,
                "all_questions_done": all_questions_done,
                "collected_count": progress["collected"],
                "total_questions": progress["total"],
                "completion_percentage": progress["percentage"],
                "missing_fields": progress["missing_fields"]
            },
            voice_settings={
                "voice": "female",
                "rate": 0.85,
                "pitch": 1.2,
                "volume": 0.8
            }
        )
        
    except Exception as e:
        print(f"Error in get_ai_response: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error generating response: {str(e)}")

@router.post("/voice-chat", response_model=VoiceChatResponse)
async def voice_chat(request: VoiceChatRequest):
    """
    Natural conversational AI for voice-based recruitment interviews
    """
    print(f"Voice chat request received - Message: '{request.message}'")
    print(f"Conversation history length: {len(request.conversation_history)}")
    print(f"Full conversation history received: {request.conversation_history}")
    
    response = get_ai_response(
        message=request.message,
        conversation_history=request.conversation_history,
        current_question_index=request.current_question_index,
        candidate_name=request.candidate_name,
        job_position=request.job_position
    )
    
    print(f"AI response generated: '{response.response}'")
    return response

@router.post("/voice-greeting")
async def get_initial_greeting(request: GreetingRequest):
    """
    Get the initial greeting from the AI recruiter
    """
    try:
        print(f"Voice greeting called with: {request}")
        
        context = f"""
        {RECRUITER_PERSONALITY}
        
        This is the very start of a professional interview call. The candidate just joined.
        - Position: {request.job_position}
        - Candidate: {request.candidate_name or "the candidate"}
        
        Give the EXACT professional greeting as specified:
        "Hi! This is the hiring assistant from TechNova Solutions. I hope you're doing well today!"
        
        Then ask the first question: "What's your full name?"
        
        Keep it professional, warm, and consistent with female voice.
        """
        
        print("Using Groq for voice greeting...")
        
        # Use Groq instead of Gemini for faster response
        chat_completion = groq_client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": context
                }
            ],
            model="llama3-8b-8192",
            temperature=0.5,
            max_tokens=100,
        )
        
        response_text = chat_completion.choices[0].message.content
        print(f"Generated response: {response_text}")
        
        return {
            "greeting": response_text,
            "voice_settings": {
                "voice": "female",
                "rate": 0.85,
                "pitch": 1.2,
                "volume": 0.8
            }
        }
        
    except Exception as e:
        print(f"Error in voice-greeting: {str(e)}")
        print(f"Error type: {type(e)}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=f"Error generating greeting: {str(e)}")

@router.post("/conversation-progress")
async def get_conversation_progress(conversation_history: List[Dict[str, str]]):
    """
    Get the current progress of information collection
    """
    try:
        conversation_data = extract_structured_data(conversation_history)
        progress = get_completion_percentage(conversation_data)
        
        return {
            "progress": progress,
            "extracted_data": conversation_data.dict(),
            "recommendations": get_next_questions(progress["missing_fields"])
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error calculating progress: {str(e)}")

def get_next_questions(missing_fields: List[str]) -> List[str]:
    """
    Get recommended next questions based on missing fields
    """
    question_map = {
        "personal_name": "What's your full name?",
        "personal_email": "What's your email address?",
        "personal_github": "Do you have a GitHub or portfolio link?",
        "tech_main_stack": "What's your main tech stack?",
        "tech_experience_years": "How many years of professional experience do you have?",
        "pref_night_shifts": "Are you okay with night shifts?",
        "pref_work_mode": "Looking for remote, in-office, or hybrid work?",
        "salary": "What are your salary expectations?",
        "resume": "Please upload your resume using the button."
    }
    
    return [question_map.get(field, f"Please provide {field}") for field in missing_fields[:3]]

def generate_final_confirmation(conversation_history: List[Dict[str, str]]) -> str:
    """
    Generate final confirmation recap of all collected information
    """
    extracted_data = extract_structured_data(conversation_history)
    
    confirmation_text = "Great! Let me confirm what you shared before we wrap up:\n"
    
    if extracted_data.personal_info.get("name"):
        confirmation_text += f"- Your full name is {extracted_data.personal_info['name']} — am I right?\n"
    
    if extracted_data.personal_info.get("email"):
        confirmation_text += f"- Your email is {extracted_data.personal_info['email']} — correct?\n"
    
    if extracted_data.personal_info.get("github"):
        confirmation_text += f"- Your GitHub is {extracted_data.personal_info['github']} — is that right?\n"
    
    if extracted_data.tech_profile.get("main_stack"):
        confirmation_text += f"- You work with {extracted_data.tech_profile['main_stack']} — correct?\n"
    
    if extracted_data.tech_profile.get("experience_years"):
        confirmation_text += f"- You've worked for {extracted_data.tech_profile['experience_years']} years — am I right?\n"
    
    if extracted_data.preferences.get("work_mode"):
        confirmation_text += f"- You prefer {extracted_data.preferences['work_mode']} work — right?\n"
    
    if extracted_data.salary:
        confirmation_text += f"- Your expected salary is {extracted_data.salary} — is that correct?\n"
    
    confirmation_text += "\nPlease confirm if all these details are accurate."
    
    return confirmation_text

@router.post("/final-confirmation")
async def get_final_confirmation(conversation_history: List[Dict[str, str]]):
    """
    Generate final confirmation recap
    """
    try:
        confirmation = generate_final_confirmation(conversation_history)
        
        return {
            "confirmation": confirmation,
            "voice_settings": {
                "voice": "female",
                "rate": 0.8,
                "pitch": 1.2,
                "volume": 0.8
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating confirmation: {str(e)}")
