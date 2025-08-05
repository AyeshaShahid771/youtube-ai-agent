import requests
import json

def test_chat_api():
    url = "http://localhost:8000/chat/"
    payload = {
        "message": "hello",
        "chat_id": "test-123"
    }
    
    try:
        print("Testing chat API...")
        print(f"URL: {url}")
        print(f"Payload: {json.dumps(payload, indent=2)}")
        
        response = requests.post(url, json=payload)
        
        print(f"Status Code: {response.status_code}")
        print(f"Response Headers: {dict(response.headers)}")
        
        if response.status_code == 200:
            print(f"Success! Response: {response.json()}")
        else:
            print(f"Error Response: {response.text}")
            
    except Exception as e:
        print(f"Request failed: {str(e)}")

if __name__ == "__main__":
    test_chat_api()
