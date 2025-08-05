import os

from dotenv import load_dotenv
from pinecone import Pinecone

# Load environment variables
load_dotenv()

# Initialize Pinecone with the v6.0.0 API (serverless compatible)
pc = Pinecone(
    api_key=os.getenv(
        "PINECONE_API_KEY",
        "pcsk_6pThNN_JarDvKYKmRJEL7XYexctgo5jXPb5uZs212ptoymFZu3SEApkNHJfwrnyy3ECAtX",
    )
)

# Define your actual index name
INDEX_NAME = os.getenv("PINECONE_INDEX_NAME", "ai-agent")

# Access the index object globally
pinecone_index = pc.Index(INDEX_NAME)


def get_index_info():
    """Get information about the Pinecone index"""
    try:
        stats = pinecone_index.describe_index_stats()
        print(f"Index: {INDEX_NAME}")
        print(f"Index stats: {stats}")
        return stats
    except Exception as e:
        print(f"Error getting index info: {str(e)}")
        return None


def upsert_embeddings(embeddings_data):
    """Upsert embeddings to Pinecone index"""
    try:
        # Get index info first
        print("📊 Checking index configuration...")
        get_index_info()

        # Check embedding dimensions
        if embeddings_data and len(embeddings_data) > 0:
            first_embedding = embeddings_data[0]["values"]
            print(f"📏 Embedding dimension: {len(first_embedding)}")

        # Upsert the embeddings in batches
        batch_size = 100
        for i in range(0, len(embeddings_data), batch_size):
            batch = embeddings_data[i : i + batch_size]
            pinecone_index.upsert(vectors=batch)

        print(f"✅ Successfully upserted {len(embeddings_data)} embeddings to Pinecone")

    except Exception as e:
        print(f"❌ Error upserting embeddings to Pinecone: {str(e)}")
        print(
            f"💡 Tip: Make sure your Pinecone index dimensions match your embedding dimensions"
        )
        raise e
        raise e
