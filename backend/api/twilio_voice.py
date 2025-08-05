from fastapi import APIRouter, Request, HTTPException, Form, File, UploadFile
from fastapi.responses import Response
from twilio.twiml.voice_response import VoiceResponse
from twilio.rest import Client
import os
import tempfile
import speech_recognition as sr
from pydub import AudioSegment
import io
from typing import Optional
import json

router = APIRouter()

# Twilio configuration
TWILIO_ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID")
TWILIO_AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN")
TWILIO_PHONE_NUMBER = os.getenv("TWILIO_PHONE_NUMBER")

if TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN:
    twilio_client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
else:
    twilio_client = None
    print("Warning: Twilio credentials not found. Voice calling will not work.")

# Initialize speech recognizer
recognizer = sr.Recognizer()

@router.post("/twilio/initiate-call")
async def initiate_twilio_call(phone_number: str):
    """Initiate a Twilio voice call to the candidate"""
    if not twilio_client:
        raise HTTPException(status_code=500, detail="Twilio not configured")
    
    try:
        # Create the call
        call = twilio_client.calls.create(
            to=phone_number,
            from_=TWILIO_PHONE_NUMBER,
            url="https://your-ngrok-url.ngrok.io/voice/twilio/voice-webhook",  # You'll need to update this
            method="POST"
        )
        
        return {"success": True, "call_sid": call.sid}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to initiate call: {str(e)}")

@router.post("/twilio/voice-webhook")
async def voice_webhook(request: Request):
    """Handle incoming Twilio voice webhook"""
    
    # Parse form data from Twilio
    form_data = await request.form()
    
    # Create TwiML response
    response = VoiceResponse()
    
    # Initial greeting message
    greeting = "Hi! I'm Sarah from TechNova Solutions. I'll be conducting your screening interview today. What's your full name?"
    
    response.say(greeting, voice='Polly.Joanna')
    
    # Gather speech input
    gather = response.gather(
        input='speech',
        timeout=10,
        speech_timeout='auto',
        action='/voice/twilio/process-speech',
        method='POST'
    )
    
    # Fallback if no speech detected
    response.say("I didn't hear anything. Let me ask again.", voice='Polly.Joanna')
    response.redirect('/voice/twilio/voice-webhook')
    
    return Response(content=str(response), media_type="application/xml")

@router.post("/twilio/process-speech")
async def process_speech(request: Request):
    """Process speech input from Twilio and generate AI response"""
    
    form_data = await request.form()
    speech_result = form_data.get("SpeechResult", "")
    confidence = float(form_data.get("Confidence", "0"))
    
    response = VoiceResponse()
    
    if speech_result and confidence > 0.5:
        print(f"Received speech: {speech_result} (confidence: {confidence})")
        
        # Generate AI response using your existing chat logic
        try:
            # Import your existing voice chat function
            from .voice_chat import get_ai_response
            
            ai_response_data = get_ai_response(
                message=speech_result,
                conversation_history=[],  # You might want to maintain session state
                current_question_index=0,
                candidate_name="candidate", 
                job_position="intern"
            )
            
            # Speak the AI response
            response.say(ai_response_data.response, voice='Polly.Joanna')
            
            # Continue gathering more input
            gather = response.gather(
                input='speech',
                timeout=15,
                speech_timeout='auto',
                action='/voice/twilio/process-speech',
                method='POST'
            )
            
            response.say("Please continue.", voice='Polly.Joanna')
            
        except Exception as e:
            print(f"Error processing speech: {e}")
            response.say("I'm sorry, there was an error processing your response. Let me try again.", voice='Polly.Joanna')
            response.redirect('/voice/twilio/process-speech')
    else:
        response.say("I didn't catch that clearly. Could you please repeat your answer?", voice='Polly.Joanna')
        
        # Try to gather speech again
        gather = response.gather(
            input='speech',
            timeout=10,
            speech_timeout='auto',
            action='/voice/twilio/process-speech',
            method='POST'
        )
    
    return Response(content=str(response), media_type="application/xml")

@router.post("/twilio/end-call")
async def end_call(call_sid: str):
    """End a Twilio call"""
    if not twilio_client:
        raise HTTPException(status_code=500, detail="Twilio not configured")
    
    try:
        call = twilio_client.calls(call_sid).update(status='completed')
        return {"success": True, "status": call.status}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to end call: {str(e)}")

@router.get("/twilio/call-status/{call_sid}")
async def get_call_status(call_sid: str):
    """Get the status of a Twilio call"""
    if not twilio_client:
        raise HTTPException(status_code=500, detail="Twilio not configured")
    
    try:
        call = twilio_client.calls(call_sid).fetch()
        return {
            "call_sid": call.sid,
            "status": call.status,
            "duration": call.duration,
            "start_time": str(call.start_time) if call.start_time else None,
            "end_time": str(call.end_time) if call.end_time else None
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get call status: {str(e)}")
    # Get form data from Twilio
    form_data = await request.form()
    
    # Create TwiML response
    response = VoiceResponse()
    
    # Start with AI greeting
    response.say(
        "Hi! This is the hiring assistant from TechNova Solutions. "
        "I hope you're doing well today! What's your full name?",
        voice="Polly.Joanna"
    )
    
    # Record the user's response
    response.record(
        action="/voice/twilio/process-speech",
        method="POST",
        max_length=10,
        finish_on_key="#",
        play_beep=True,
        recording_status_callback="/voice/twilio/recording-status"
    )
    
    return Response(content=str(response), media_type="application/xml")

@router.post("/twilio/process-speech")
async def process_speech(request: Request):
    """Process recorded speech from Twilio"""
    form_data = await request.form()
    recording_url = form_data.get("RecordingUrl")
    
    if not recording_url:
        # No recording, ask again
        response = VoiceResponse()
        response.say("I didn't catch that. Could you please repeat your answer?", voice="Polly.Joanna")
        response.record(
            action="/voice/twilio/process-speech",
            method="POST",
            max_length=10,
            finish_on_key="#",
            play_beep=True
        )
        return Response(content=str(response), media_type="application/xml")
    
    try:
        # Download and process the recording
        import requests
        audio_response = requests.get(recording_url + ".wav")
        
        if audio_response.status_code == 200:
            # Process the audio with speech recognition
            audio_data = io.BytesIO(audio_response.content)
            
            # Convert to format compatible with speech_recognition
            audio_segment = AudioSegment.from_wav(audio_data)
            
            # Convert to raw audio data
            raw_audio = audio_segment.raw_data
            
            # Create AudioData object for speech_recognition
            audio_for_recognition = sr.AudioData(
                raw_audio, 
                audio_segment.frame_rate, 
                audio_segment.sample_width
            )
            
            # Recognize speech
            try:
                transcript = recognizer.recognize_google(audio_for_recognition)
                print(f"Transcribed: {transcript}")
                
                # Process with AI (integrate with your existing AI chat logic)
                ai_response = await process_with_ai(transcript)
                
                # Create response
                response = VoiceResponse()
                response.say(ai_response, voice="Polly.Joanna")
                
                # Continue the conversation
                response.record(
                    action="/voice/twilio/process-speech",
                    method="POST",
                    max_length=10,
                    finish_on_key="#",
                    play_beep=True
                )
                
                return Response(content=str(response), media_type="application/xml")
                
            except sr.UnknownValueError:
                # Speech not recognized
                response = VoiceResponse()
                response.say("I couldn't understand that. Could you please speak more clearly?", voice="Polly.Joanna")
                response.record(
                    action="/voice/twilio/process-speech",
                    method="POST",
                    max_length=10,
                    finish_on_key="#",
                    play_beep=True
                )
                return Response(content=str(response), media_type="application/xml")
                
    except Exception as e:
        print(f"Error processing speech: {e}")
        response = VoiceResponse()
        response.say("I'm having trouble processing your response. Let's try again.", voice="Polly.Joanna")
        response.record(
            action="/voice/twilio/process-speech",
            method="POST",
            max_length=10,
            finish_on_key="#",
            play_beep=True
        )
        return Response(content=str(response), media_type="application/xml")

async def process_with_ai(user_message: str) -> str:
    """Process user message with AI (integrate with your existing logic)"""
    # This should integrate with your existing AI chat logic
    # For now, return a simple response
    
    # You can import and use your existing sendToAI logic here
    # from your chat.py or voice_chat.py files
    
    if "name" in user_message.lower():
        return f"Nice to meet you! I heard you said {user_message}. Is that correct? Please say yes or no."
    else:
        return "Thank you for your response. What's your phone number?"

@router.post("/twilio/recording-status")
async def recording_status(request: Request):
    """Handle recording status callbacks from Twilio"""
    form_data = await request.form()
    recording_status = form_data.get("RecordingStatus")
    print(f"Recording status: {recording_status}")
    return {"status": "received"}

@router.post("/twilio/end-call")
async def end_call(call_sid: str):
    """End a Twilio call"""
    if not twilio_client:
        raise HTTPException(status_code=500, detail="Twilio not configured")
    
    try:
        call = twilio_client.calls(call_sid).update(status="completed")
        return {"success": True, "status": call.status}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to end call: {str(e)}")
