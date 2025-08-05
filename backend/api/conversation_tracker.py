import json
import re
from typing import Dict, List, Any
from pydantic import BaseModel

class ConversationData(BaseModel):
    personal_info: Dict[str, str] = {}
    tech_profile: Dict[str, str] = {}
    projects: List[Dict[str, str]] = []
    preferences: Dict[str, str] = {}
    salary: str = ""
    resume_uploaded: bool = False

def extract_structured_data(conversation_history: List[Dict[str, str]]) -> ConversationData:
    """
    Extract structured information from the conversation history
    """
    data = ConversationData()
    
    conversation_text = " ".join([msg.get("content", "") for msg in conversation_history])
    conversation_lower = conversation_text.lower()
    
    # Extract personal information
    # Name extraction - FIXED patterns
    name_patterns = [
        r"my name is ([a-zA-Z\s]+)",
        r"i'm ([a-zA-Z\s]+)",
        r"call me ([a-zA-Z\s]+)",
        r"(?:^|\s)([A-Z][a-z]+\s+[A-Z][a-z]+)(?:\s|$)",  # Match "Ayesha Shahid" pattern
        r"name.*?([A-Z][a-z]+\s+[A-Z][a-z]+)",  # Match capitalized names
        r"([a-zA-Z]{2,}\s+[a-zA-Z]{2,})"  # Two words that could be a name
    ]
    
    # Check the most recent messages first for names
    recent_messages = conversation_history[-3:] if len(conversation_history) >= 3 else conversation_history
    for msg in recent_messages:
        content = msg.get("content", "")
        for pattern in name_patterns:
            match = re.search(pattern, content)
            if match:
                potential_name = match.group(1).strip()
                # Validate it looks like a real name (at least 2 words, starts with capitals)
                if len(potential_name.split()) >= 2 and all(word[0].isupper() for word in potential_name.split() if len(word) > 0):
                    data.personal_info["name"] = potential_name.title()
                    break
        if "name" in data.personal_info:
            break
    
    # Email extraction - ENHANCED patterns
    email_patterns = [
        r"([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})",  # Standard email
        r"([a-zA-Z0-9._%+-]+)\s*at\s*the\s*rate\s*([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})",  # "name at the rate domain"
        r"([a-zA-Z0-9._%+-]+)\s*at\s*([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})",  # "name at domain"
        r"([a-zA-Z0-9._%+-]+)\s*@\s*([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})",  # With spaces around @
        r"my\s+email\s+is\s+([A-Za-z]+\s+[A-Za-z]+)\s+(gmail\.com|yahoo\.com|hotmail\.com|outlook\.com|[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})",  # "my email is Name Name gmail.com"
        r"([a-zA-Z0-9._%+-]+)\s+(gmail\.com|yahoo\.com|hotmail\.com|outlook\.com|[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})",  # "name gmail.com" format
    ]
    
    for pattern in email_patterns:
        match = re.search(pattern, conversation_text)
        if match:
            if len(match.groups()) == 2:  # Pattern with domain separate
                username = match.group(1)
                domain = match.group(2)
                
                # Handle names with spaces (convert "Ayesha Shahid" to "ayeshashahid")
                if ' ' in username:
                    username = username.replace(' ', '').lower()
                
                email = f"{username}@{domain}"
            else:  # Standard email pattern
                email = match.group(1)
            data.personal_info["email"] = email
            break
    
    # GitHub/Username extraction
    github_patterns = [
        r"github\.com/([a-zA-Z0-9_-]+)",
        r"github.*?([a-zA-Z0-9_-]+)",
        r"my\s+github\s+is\s+([a-zA-Z0-9_-]+)",
        r"username\s+is\s+([a-zA-Z0-9_-]+)",
        r"slack\s+(?:username\s+)?(?:is\s+)?([a-zA-Z0-9_-]+)",
        r"discord\s+(?:username\s+)?(?:is\s+)?([a-zA-Z0-9_-]+)",
        r"go\s+by\s+([a-zA-Z0-9_-]+)",
        r"portfolio.*?(https?://[^\s]+)"
    ]
    
    for pattern in github_patterns:
        match = re.search(pattern, conversation_lower)
        if match:
            data.personal_info["github"] = match.group(1)
            break
    
    # Tech stack extraction
    tech_keywords = ["python", "react", "javascript", "node", "rails", "ruby", "devops", "docker", "aws", "typescript"]
    mentioned_tech = [tech for tech in tech_keywords if tech in conversation_lower]
    if mentioned_tech:
        data.tech_profile["main_stack"] = ", ".join(mentioned_tech)
    
    # Experience years
    years_patterns = [
        r"(\d+)\s*years?\s*(?:of\s*)?(?:experience|exp)",
        r"(?:experience|exp).*?(\d+)\s*years?",
        r"(\d+)\s*yrs?"
    ]
    
    for pattern in years_patterns:
        match = re.search(pattern, conversation_lower)
        if match:
            data.tech_profile["experience_years"] = match.group(1)
            break
    
    # Remote work experience
    if any(word in conversation_lower for word in ["remote", "worked remotely", "from home", "distributed"]):
        data.tech_profile["remote_experience"] = "yes"
    
    # Night shifts preference
    if "night shift" in conversation_lower:
        if any(word in conversation_lower for word in ["okay", "fine", "yes", "comfortable"]):
            data.preferences["night_shifts"] = "yes"
        elif any(word in conversation_lower for word in ["no", "not", "prefer day"]):
            data.preferences["night_shifts"] = "no"
    
    # Work mode preference
    if "remote" in conversation_lower and "prefer" in conversation_lower:
        data.preferences["work_mode"] = "remote"
    elif "office" in conversation_lower or "in-house" in conversation_lower:
        data.preferences["work_mode"] = "office"
    elif "hybrid" in conversation_lower:
        data.preferences["work_mode"] = "hybrid"
    
    # Salary extraction
    salary_patterns = [
        r"(\d+k)",
        r"(\d+,?\d*)\s*(?:dollars?|usd|\$)",
        r"\$(\d+,?\d*)",
        r"salary.*?(\d+)"
    ]
    
    for pattern in salary_patterns:
        match = re.search(pattern, conversation_lower)
        if match:
            data.salary = match.group(1)
            break
    
    return data

def get_completion_percentage(data: ConversationData) -> Dict[str, Any]:
    """
    Calculate what percentage of required information has been collected
    """
    required_fields = {
        "personal_info": ["name", "email"],
        "tech_profile": ["main_stack", "experience_years"],
        "preferences": ["night_shifts", "work_mode"],
        "salary": True,
        "resume_uploaded": True
    }
    
    collected = 0
    total = 0
    
    # Check personal info
    for field in required_fields["personal_info"]:
        total += 1
        if field in data.personal_info and data.personal_info[field]:
            collected += 1
    
    # Check tech profile
    for field in required_fields["tech_profile"]:
        total += 1
        if field in data.tech_profile and data.tech_profile[field]:
            collected += 1
    
    # Check preferences
    for field in required_fields["preferences"]:
        total += 1
        if field in data.preferences and data.preferences[field]:
            collected += 1
    
    # Check salary
    total += 1
    if data.salary:
        collected += 1
    
    # Check resume
    total += 1
    if data.resume_uploaded:
        collected += 1
    
    return {
        "collected": collected,
        "total": total,
        "percentage": round((collected / total) * 100, 1),
        "missing_fields": get_missing_fields(data, required_fields)
    }

def get_missing_fields(data: ConversationData, required_fields: Dict) -> List[str]:
    """
    Get list of missing required fields
    """
    missing = []
    
    for field in required_fields["personal_info"]:
        if field not in data.personal_info or not data.personal_info[field]:
            missing.append(f"personal_{field}")
    
    for field in required_fields["tech_profile"]:
        if field not in data.tech_profile or not data.tech_profile[field]:
            missing.append(f"tech_{field}")
    
    for field in required_fields["preferences"]:
        if field not in data.preferences or not data.preferences[field]:
            missing.append(f"pref_{field}")
    
    if not data.salary:
        missing.append("salary")
    
    if not data.resume_uploaded:
        missing.append("resume")
    
    return missing
