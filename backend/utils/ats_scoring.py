from typing import Dict, Any, List
import re

# Job descriptions and requirements for TechNova Solutions
JOB_DESCRIPTIONS = {
    "frontend_engineer": {
        "title": "Frontend Engineer (React / Next.js)",
        "description": """
        We're looking for a skilled Frontend Engineer to build modern web applications.
        You'll work with React, Next.js, TypeScript, and modern CSS frameworks.
        """,
        "required_skills": [
            "react", "reactjs", "next.js", "nextjs", "javascript", "typescript", 
            "html", "css", "tailwind", "sass", "scss", "bootstrap"
        ],
        "preferred_skills": [
            "redux", "zustand", "graphql", "rest api", "webpack", "vite", 
            "testing", "jest", "cypress", "figma", "git"
        ],
        "experience_years": 2,
        "weight_distribution": {
            "skills": 40,
            "experience": 25,
            "projects": 20,
            "education": 10,
            "certifications": 5
        }
    },
    "backend_developer": {
        "title": "Backend Developer (Python / Node / Rails)",
        "description": """
        Join our backend team to build scalable APIs and microservices.
        Work with Python, Node.js, Ruby on Rails, databases, and cloud platforms.
        """,
        "required_skills": [
            "python", "node.js", "nodejs", "ruby", "rails", "api", "rest", 
            "fastapi", "django", "flask", "express", "database", "sql"
        ],
        "preferred_skills": [
            "postgresql", "mongodb", "redis", "docker", "aws", "gcp", "azure",
            "microservices", "graphql", "rabbitmq", "kafka", "git"
        ],
        "experience_years": 3,
        "weight_distribution": {
            "skills": 45,
            "experience": 30,
            "projects": 15,
            "education": 8,
            "certifications": 2
        }
    },
    "mobile_developer": {
        "title": "Mobile Developer (React Native / Flutter)",
        "description": """
        Build cross-platform mobile applications for iOS and Android.
        Use React Native, Flutter, and native development tools.
        """,
        "required_skills": [
            "react native", "flutter", "dart", "mobile", "ios", "android",
            "javascript", "typescript", "mobile app", "app development"
        ],
        "preferred_skills": [
            "swift", "kotlin", "java", "xcode", "android studio", "firebase",
            "app store", "play store", "redux", "bloc", "git"
        ],
        "experience_years": 2,
        "weight_distribution": {
            "skills": 40,
            "experience": 25,
            "projects": 25,
            "education": 8,
            "certifications": 2
        }
    },
    "ai_engineer": {
        "title": "LLM/AI Agents Engineer (LangChain, Gemini, Pinecone)",
        "description": """
        Work with cutting-edge AI technologies to build intelligent agents and LLM applications.
        Use LangChain, OpenAI, Gemini, Pinecone, and modern AI frameworks.
        """,
        "required_skills": [
            "langchain", "openai", "gemini", "pinecone", "llm", "ai", "machine learning",
            "python", "vector database", "embeddings", "transformers"
        ],
        "preferred_skills": [
            "huggingface", "pytorch", "tensorflow", "rag", "fine-tuning",
            "prompt engineering", "anthropic", "claude", "chroma", "weaviate"
        ],
        "experience_years": 2,
        "weight_distribution": {
            "skills": 50,
            "experience": 25,
            "projects": 15,
            "education": 8,
            "certifications": 2
        }
    },
    "devops_engineer": {
        "title": "DevOps Engineer (AWS, Docker, K8s)",
        "description": """
        Manage cloud infrastructure, CI/CD pipelines, and containerized applications.
        Work with AWS, Docker, Kubernetes, and Infrastructure as Code.
        """,
        "required_skills": [
            "aws", "docker", "kubernetes", "k8s", "ci/cd", "devops", "linux",
            "terraform", "ansible", "jenkins", "git", "bash"
        ],
        "preferred_skills": [
            "helm", "prometheus", "grafana", "elasticsearch", "nginx", "apache",
            "cloudformation", "iam", "vpc", "ec2", "s3", "rds"
        ],
        "experience_years": 3,
        "weight_distribution": {
            "skills": 45,
            "experience": 35,
            "projects": 10,
            "education": 8,
            "certifications": 2
        }
    },
    "ui_ux_designer": {
        "title": "UI/UX Designer",
        "description": """
        Design beautiful and intuitive user interfaces and experiences.
        Create wireframes, prototypes, and design systems.
        """,
        "required_skills": [
            "ui design", "ux design", "figma", "sketch", "adobe", "photoshop",
            "illustrator", "wireframes", "prototyping", "user research"
        ],
        "preferred_skills": [
            "design systems", "usability testing", "interaction design",
            "user journey", "personas", "information architecture", "html", "css"
        ],
        "experience_years": 2,
        "weight_distribution": {
            "skills": 35,
            "experience": 20,
            "projects": 35,
            "education": 8,
            "certifications": 2
        }
    },
    "project_manager": {
        "title": "Project Manager & Product Owner",
        "description": """
        Lead cross-functional teams and manage product development lifecycle.
        Experience with Agile, Scrum, and product management tools.
        """,
        "required_skills": [
            "project management", "scrum", "agile", "product management",
            "jira", "confluence", "stakeholder management", "leadership"
        ],
        "preferred_skills": [
            "pmp", "csm", "kanban", "roadmap", "user stories", "sprint planning",
            "risk management", "budget management", "communication"
        ],
        "experience_years": 4,
        "weight_distribution": {
            "skills": 30,
            "experience": 40,
            "projects": 20,
            "education": 8,
            "certifications": 2
        }
    },
    "intern": {
        "title": "Intern (Software & QA roles)",
        "description": """
        Entry-level positions for students and recent graduates.
        Learn and contribute to software development and quality assurance.
        """,
        "required_skills": [
            "programming", "software development", "testing", "qa", "computer science",
            "any programming language", "problem solving", "learning"
        ],
        "preferred_skills": [
            "javascript", "python", "java", "c++", "git", "sql", "html", "css",
            "data structures", "algorithms", "object oriented programming"
        ],
        "experience_years": 0,
        "weight_distribution": {
            "skills": 30,
            "experience": 10,
            "projects": 30,
            "education": 25,
            "certifications": 5
        }
    }
}

def calculate_skills_score(resume_data: Dict[str, Any], job_config: Dict[str, Any]) -> int:
    """Calculate skills match score for specific job"""
    resume_skills = [skill.lower() for skill in resume_data.get('skills', [])]
    resume_text = (resume_data.get('summary', '') + ' ' + 
                  ' '.join([exp.get('jobTitle', '') + ' ' + exp.get('organization', '') 
                           for exp in resume_data.get('experience', [])])).lower()
    
    # Check required skills
    required_skills = job_config['required_skills']
    required_matches = 0
    for skill in required_skills:
        if any(skill in resume_skill for resume_skill in resume_skills) or skill in resume_text:
            required_matches += 1
    
    required_score = (required_matches / len(required_skills)) * 60  # 60% weight for required
    
    # Check preferred skills
    preferred_skills = job_config['preferred_skills']
    preferred_matches = 0
    for skill in preferred_skills:
        if any(skill in resume_skill for resume_skill in resume_skills) or skill in resume_text:
            preferred_matches += 1
    
    preferred_score = (preferred_matches / len(preferred_skills)) * 40  # 40% weight for preferred
    
    return min(int(required_score + preferred_score), 100)

def calculate_experience_score(resume_data: Dict[str, Any], job_config: Dict[str, Any]) -> int:
    """Calculate experience score based on job requirements"""
    total_months = resume_data.get('total_experience_months', 0)
    required_years = job_config['experience_years']
    required_months = required_years * 12
    
    if required_months == 0:  # Intern position
        return 100 if total_months >= 0 else 50
    
    if total_months >= required_months * 1.5:  # 50% more than required
        return 100
    elif total_months >= required_months:  # Meets requirement
        return 85
    elif total_months >= required_months * 0.7:  # 70% of requirement
        return 70
    elif total_months >= required_months * 0.4:  # 40% of requirement  
        return 50
    else:
        return 25

def calculate_projects_score(resume_data: Dict[str, Any], job_config: Dict[str, Any]) -> int:
    """Calculate project relevance score"""
    experience = resume_data.get('experience', [])
    summary = resume_data.get('summary', '').lower()
    
    # Count relevant projects/experience
    relevant_projects = 0
    total_projects = len(experience)
    
    required_skills = job_config['required_skills']
    for exp in experience:
        job_title = exp.get('jobTitle', '').lower()
        organization = exp.get('organization', '').lower()
        
        # Check if experience is relevant to job
        for skill in required_skills:
            if skill in job_title or skill in organization:
                relevant_projects += 1
                break
    
    # Check summary for project mentions
    project_keywords = ['project', 'built', 'developed', 'created', 'implemented', 'designed']
    project_mentions = sum(1 for keyword in project_keywords if keyword in summary)
    
    if total_projects == 0:
        return 30 if project_mentions > 0 else 10
    
    relevance_ratio = relevant_projects / total_projects
    base_score = relevance_ratio * 70
    bonus_score = min(project_mentions * 5, 30)
    
    return min(int(base_score + bonus_score), 100)

def calculate_education_score(resume_data: Dict[str, Any], job_config: Dict[str, Any]) -> int:
    """Calculate education relevance score"""
    education = resume_data.get('education', [])
    
    if not education:
        return 30  # Some score for no formal education but possible self-taught
    
    relevant_fields = [
        'computer science', 'software engineering', 'information technology',
        'computer engineering', 'data science', 'artificial intelligence',
        'cybersecurity', 'information systems', 'mathematics', 'engineering'
    ]
    
    highest_score = 0
    for edu in education:
        degree = edu.get('accreditation', '').lower()
        organization = edu.get('organization', '').lower()
        
        # Check degree relevance
        is_relevant = any(field in degree for field in relevant_fields)
        
        # Degree level scoring
        if 'phd' in degree or 'doctorate' in degree:
            level_score = 100
        elif 'master' in degree or 'msc' in degree or 'mba' in degree:
            level_score = 90
        elif 'bachelor' in degree or 'bsc' in degree or 'bs' in degree:
            level_score = 80
        elif 'associate' in degree or 'diploma' in degree:
            level_score = 60
        else:
            level_score = 40
        
        # Apply relevance multiplier
        final_score = level_score if is_relevant else level_score * 0.7
        highest_score = max(highest_score, final_score)
    
    return min(int(highest_score), 100)

def calculate_certifications_score(resume_data: Dict[str, Any], job_config: Dict[str, Any]) -> int:
    """Calculate certifications relevance score"""
    certifications = resume_data.get('certifications', [])
    
    if not certifications:
        return 50  # Neutral score for no certifications
    
    job_type = job_config.get('title', '').lower()
    relevant_certs = 0
    
    # Define relevant certifications by job type
    cert_mapping = {
        'frontend': ['react', 'javascript', 'angular', 'vue', 'css', 'html', 'web'],
        'backend': ['python', 'node', 'java', 'sql', 'aws', 'docker', 'api'],
        'mobile': ['ios', 'android', 'react native', 'flutter', 'swift', 'kotlin'],
        'ai': ['machine learning', 'ai', 'tensorflow', 'pytorch', 'aws ml', 'google cloud ml'],
        'devops': ['aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'terraform'],
        'design': ['ux', 'ui', 'adobe', 'figma', 'design'],
        'project': ['pmp', 'scrum', 'agile', 'csm', 'project management'],
        'intern': ['any certification', 'coursera', 'udemy', 'edx', 'codecademy']
    }
    
    # Find relevant certification keywords
    relevant_keywords = []
    for job_key, keywords in cert_mapping.items():
        if job_key in job_type:
            relevant_keywords.extend(keywords)
    
    # Count relevant certifications
    for cert in certifications:
        cert_name = cert.get('name', '').lower() if isinstance(cert, dict) else str(cert).lower()
        if any(keyword in cert_name for keyword in relevant_keywords):
            relevant_certs += 1
    
    if relevant_certs == 0:
        return 40
    elif relevant_certs >= 3:
        return 100
    else:
        return 40 + (relevant_certs * 20)

def calculate_job_specific_ats_score(resume_data: Dict[str, Any], job_type: str) -> Dict[str, Any]:
    """
    Calculate ATS score specific to job type
    Returns detailed breakdown and final score
    """
    if job_type not in JOB_DESCRIPTIONS:
        job_type = "intern"  # Default to intern if job type not found
    
    job_config = JOB_DESCRIPTIONS[job_type]
    weights = job_config['weight_distribution']
    
    # Calculate individual scores
    skills_score = calculate_skills_score(resume_data, job_config)
    experience_score = calculate_experience_score(resume_data, job_config)
    projects_score = calculate_projects_score(resume_data, job_config)
    education_score = calculate_education_score(resume_data, job_config)
    certifications_score = calculate_certifications_score(resume_data, job_config)
    
    # Calculate weighted final score
    final_score = (
        (skills_score * weights['skills'] / 100) +
        (experience_score * weights['experience'] / 100) +
        (projects_score * weights['projects'] / 100) +
        (education_score * weights['education'] / 100) +
        (certifications_score * weights['certifications'] / 100)
    )
    
    return {
        "job_title": job_config['title'],
        "final_score": min(int(final_score), 100),
        "breakdown": {
            "skills": {"score": skills_score, "weight": weights['skills']},
            "experience": {"score": experience_score, "weight": weights['experience']},
            "projects": {"score": projects_score, "weight": weights['projects']},
            "education": {"score": education_score, "weight": weights['education']},
            "certifications": {"score": certifications_score, "weight": weights['certifications']}
        },
        "required_skills_found": calculate_skills_score(resume_data, job_config),
        "experience_requirement": f"{job_config['experience_years']} years",
        "candidate_experience": f"{resume_data.get('total_experience_months', 0) // 12} years"
    }

def get_available_jobs() -> List[Dict[str, str]]:
    """Get list of all available job positions"""
    return [
        {"key": key, "title": config["title"], "description": config["description"]}
        for key, config in JOB_DESCRIPTIONS.items()
    ]

def get_job_description(job_type: str) -> str:
    """Get detailed job description for specific role"""
    if job_type in JOB_DESCRIPTIONS:
        return JOB_DESCRIPTIONS[job_type]["description"]
    return "General software development position at TechNova Solutions."
