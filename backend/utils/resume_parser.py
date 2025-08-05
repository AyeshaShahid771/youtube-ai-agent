import os
import requests
import json
from typing import Dict, Any, Optional
import tempfile

class AffindaResumeParser:
    def __init__(self):
        self.api_key = os.getenv("AFFINDA_API_KEY", "your_affinda_api_key")
        self.base_url = "https://api.affinda.com/v3"
        self.headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
    
    async def parse_resume(self, file_content: bytes, filename: str) -> Dict[str, Any]:
        """Parse resume using Affinda API"""
        
        try:
            # Create multipart form data
            files = {
                'file': (filename, file_content, 'application/pdf')
            }
            
            headers = {
                "Authorization": f"Bearer {self.api_key}"
            }
            
            # Upload and parse resume
            response = requests.post(
                f"{self.base_url}/documents",
                headers=headers,
                files=files
            )
            
            if response.status_code == 201:
                result = response.json()
                return self._extract_resume_data(result)
            else:
                print(f"Affinda API error: {response.status_code} - {response.text}")
                return self._create_mock_resume_data(filename)
                
        except Exception as e:
            print(f"Error parsing resume with Affinda: {e}")
            return self._create_mock_resume_data(filename)
    
    def _extract_resume_data(self, affinda_response: Dict[str, Any]) -> Dict[str, Any]:
        """Extract relevant data from Affinda response"""
        
        data = affinda_response.get('data', {})
        
        return {
            "name": data.get('name', {}).get('raw', ''),
            "email": data.get('emails', [{}])[0].get('raw', '') if data.get('emails') else '',
            "phone": data.get('phoneNumbers', [{}])[0].get('raw', '') if data.get('phoneNumbers') else '',
            "skills": [skill.get('name', '') for skill in data.get('skills', [])],
            "experience": data.get('workExperience', []),
            "education": data.get('education', []),
            "summary": data.get('summary', ''),
            "languages": [lang.get('name', '') for lang in data.get('languages', [])],
            "certifications": data.get('certifications', []),
            "total_experience_months": data.get('totalYearsExperience', 0) * 12 if data.get('totalYearsExperience') else 0
        }
    
    def _create_mock_resume_data(self, filename: str) -> Dict[str, Any]:
        """Create mock resume data as fallback"""
        
        return {
            "name": "John Doe",
            "email": "john.doe@email.com",
            "phone": "+1234567890",
            "skills": ["JavaScript", "Python", "React", "Node.js"],
            "experience": [
                {
                    "organization": "Tech Company",
                    "jobTitle": "Software Developer",
                    "startDate": "2020-01-01",
                    "endDate": "2023-12-31"
                }
            ],
            "education": [
                {
                    "organization": "University",
                    "accreditation": "Bachelor's in Computer Science",
                    "grade": "3.8"
                }
            ],
            "summary": "Experienced software developer with expertise in web technologies",
            "languages": ["English"],
            "certifications": [],
            "total_experience_months": 48,
            "filename": filename
        }

async def parse_resume_with_affinda(file_content: bytes, filename: str) -> Dict[str, Any]:
    """Parse resume using Affinda API"""
    parser = AffindaResumeParser()
    return await parser.parse_resume(file_content, filename)

async def get_affinda_score(resume_data: Dict[str, Any], job_description: str, job_type: str = "intern") -> int:
    """Calculate ATS score based on resume data and job type"""
    
    try:
        # Import the new ATS scoring system
        from utils.ats_scoring import calculate_job_specific_ats_score
        
        # Calculate job-specific ATS score
        ats_result = calculate_job_specific_ats_score(resume_data, job_type)
        
        return ats_result["final_score"]
        
    except Exception as e:
        print(f"Error calculating ATS score: {e}")
        return 70  # Default score
