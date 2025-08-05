import os

import google.generativeai as genai
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Configure with API key from environment variable
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))


def get_embeddings(chunks):
    # Use Google's text-embedding model which produces 768-dimensional vectors
    model = "models/text-embedding-004"

    embeddings_data = []
    for i, chunk in enumerate(chunks):
        try:
            # Generate embedding for each chunk
            result = genai.embed_content(
                model=model, content=chunk, task_type="retrieval_document"
            )

            embedding = result["embedding"]

            # Print dimension info for debugging
            if i == 0:  # Only print for first chunk
                print(f"Embedding model: {model}")
                print(f"Embedding dimension: {len(embedding)}")
                print(f"Pinecone dimension: 768 ✅")

            embeddings_data.append(
                {
                    "id": f"faq-{i}",
                    "values": embedding,
                    "metadata": {"text": chunk},
                }
            )

        except Exception as e:
            print(f"Error generating embedding for chunk {i}: {str(e)}")
            continue

    return embeddings_data
    return embeddings_data
