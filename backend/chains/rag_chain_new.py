from langchain.chains import RetrievalQA
from langchain.prompts import PromptTemplate
from langchain_community.vectorstores import Pinecone
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings
from utils.pinecone_client import pinecone_index

# Load LLM + Embedding model
llm = ChatGoogleGenerativeAI(model="gemini-1.5-flash", temperature=0.2)
embeddings = GoogleGenerativeAIEmbeddings(model="models/embedding-001")

# Custom RAG Prompt
rag_prompt = PromptTemplate.from_template(
    """
Hi! I am an assistant agent of TechNova Solutions, looking forward to address your queries.

You are a helpful assistant for TechNova Solutions, a software house. Answer questions only using the context provided about TechNova Solutions policies, procedures, and services.

If the question is related to TechNova Solutions but you don't find the answer in the context, say:
"I'm sorry, I couldn't find that specific information in our records. Please contact our support team for more details."

If the question is not related to TechNova Solutions, software development, or our company services, kindly respond:
"Sorry, I am a TechNova Solutions assistant. I can only help with questions regarding TechNova Solutions, our services, policies, and software development. Please feel free to ask me anything related to our company."

Context:
{context}

Question:
{question}
"""
)


# Main RAG Chain Function
async def run_faq_chain(question: str) -> str:
    vectorstore = Pinecone(
        index=pinecone_index,
        embedding=embeddings,
        text_key="text",  # Required parameter for text field name
    )
    retriever = vectorstore.as_retriever()

    qa_chain = RetrievalQA.from_chain_type(
        llm=llm,
        retriever=retriever,
        chain_type="stuff",
        chain_type_kwargs={"prompt": rag_prompt},
    )

    result = qa_chain.run(question)
    return result
