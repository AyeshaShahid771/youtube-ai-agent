from api.chat import router as chat_router
from api.application import router as application_router
from api.voice_chat import router as voice_chat_router
from api.twilio_voice import router as twilio_voice_router
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# Allow frontend (localhost or vercel)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Change this in production!
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(chat_router, prefix="/chat", tags=["Chat"])
app.include_router(application_router, prefix="/application", tags=["Application"])
app.include_router(voice_chat_router, prefix="/voice", tags=["Voice Chat"])
app.include_router(twilio_voice_router, prefix="/voice", tags=["Twilio Voice"])


@app.get("/")
def root():
    return {"status": "AI backend running"}


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "message": "Backend is running successfully"
    }
