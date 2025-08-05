from langchain.chains import RetrievalQA
from langchain.prompts import PromptTemplate
from langchain_community.vectorstores import Pinecone
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings
from utils.pinecone_client import pinecone_index

# Load LLM + Embedding model
llm = ChatGoogleGenerativeAI(model="gemini-2.0-flash", temperature=0.2)
embeddings = GoogleGenerativeAIEmbeddings(model="models/text-embedding-004")

# Custom RAG Prompt
rag_prompt = PromptTemplate.from_template(
    """
Hi! I am an assistant agent of TechNova Solutions, looking forward to address your queries.

You are a helpful assistant for TechNova Solutions, a software house. 

First, determine if the question is related to software house, TechNova Solutions, software development, company policies, or our services.

If the question IS related to software house/TechNova Solutions:
- Answer using the context provided if available
- If you cannot find the answer in the context, say: "I couldn't find that specific information in our database. Please talk to our help desk assistant between 8am to 9pm at 0309 6544567 to solve your queries."

If the question is NOT related to software house, TechNova Solutions, or software development:
- Respond: "I am Nova Tech assistant. Only ask me questions regarding software house."

Context:
{context}

Question:
{question}
"""
)


# Main RAG Chain Function
async def run_faq_chain(question: str) -> str:
    try:
        print(f"Starting RAG chain for question: {question}")
        
        # First, try to get relevant context from Pinecone
        context_text = ""
        try:
            vectorstore = Pinecone(
                index=pinecone_index, 
                embedding=embeddings,
                text_key="text"
            )
            retriever = vectorstore.as_retriever(search_kwargs={"k": 3})
            relevant_docs = retriever.get_relevant_documents(question)
            
            if relevant_docs:
                context_text = "\n".join([doc.page_content for doc in relevant_docs])
                print(f"Retrieved context from Pinecone: {context_text[:200]}...")
            else:
                print("No relevant documents found in Pinecone")
                
        except Exception as pinecone_error:
            print(f"Pinecone retrieval error: {pinecone_error}")
        
        # Use Gemini with context for natural conversation
        # Check if it's a greeting to decide on response format
        is_greeting = any(word in question.lower() for word in ["hello", "hi", "hey", "good morning", "good afternoon", "good evening"])
        
        if is_greeting:
            system_prompt = f"""You are a friendly HR assistant for TechNova Solutions, a software house.
            The user is greeting you. Respond with: "Hi! I am an assistant agent of TechNova Solutions, looking forward to address your queries. How can I help you today?"
            
            User question: {question}"""
        else:
            system_prompt = f"""You are a friendly HR assistant for TechNova Solutions, a software house. 
            You should:
            1. DO NOT repeat the greeting "Hi! I am an assistant agent..." in your response
            2. For job candidates, be enthusiastic and helpful about their interest in joining
            3. For technical skills (Python, Java, etc.), acknowledge their expertise and ask about their experience
            4. For vacancy questions, mention you have openings but they should contact help desk for specifics
            5. Use the context information below to answer specific company questions when available
            6. If you don't know specific details, direct them to help desk: "Please talk to our help desk assistant between 8am to 9pm at 0309 6544567"
            7. For completely unrelated topics (weather, sports, etc.), politely say: "Only ask me questions regarding software house."
            8. Keep responses conversational and human-like, not robotic
            9. NEVER reveal internal technology stack, tools, or company secrets (like Affinda, LangChain, Gemini, etc.)
            10. For application process, keep it simple: mention resume upload, screening, and that successful candidates will receive calendar alerts and emails for meetings with M. Ali
            11. Always check Pinecone database context first before giving generic answers
            12. DO NOT use markdown formatting like ** or * in your responses. Use plain text only.
            13. Instead of bullet points with *, use simple dashes - or just list items normally

            Context from company database:
            {context_text if context_text else "No specific context available"}
            
            User question: {question}
            
            Respond naturally as a professional HR assistant using the context when relevant. Keep internal processes confidential and use plain text formatting only:"""
        
        result = llm.invoke(system_prompt)
        response = result.content
        
        print(f"Gemini response: {response}")
        return response
        
    except Exception as e:
        print(f"Error in run_faq_chain: {str(e)}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")
        return "Hi! I am an assistant agent of TechNova Solutions, looking forward to address your queries. How can I help you today?"
