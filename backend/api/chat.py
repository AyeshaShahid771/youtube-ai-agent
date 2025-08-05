from fastapi import APIRouter, Request, HTTPException
from chains.rag_chain import run_faq_chain
import traceback
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/")
async def handle_chat(request: Request):
    try:
        logger.info("Received chat request")
        
        data = await request.json()
        user_message = data.get("message", "")
        
        logger.info(f"User message: {user_message}")

        if not user_message:
            logger.warning("Empty message received")
            return {"error": "Message is required"}

        # Use Gemini for natural responses
        response = await run_faq_chain(user_message)
        
        return {"response": response}
        
    except Exception as e:
        logger.error(f"Error in handle_chat: {str(e)}")
        logger.error(f"Traceback: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")
