#!/usr/bin/env python3

from api.conversation_tracker import extract_structured_data

# Test the conversation tracker
conversation = [{'role': 'user', 'content': 'my name is Ayesha Shahid'}]
result = extract_structured_data(conversation)
print('Extracted data:', result.dict())
print('Name extracted:', result.personal_info.get('name', 'NOT FOUND'))
