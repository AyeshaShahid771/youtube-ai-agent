import sys
import os

# Add the parent directory (backend) to the Python path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from pinecone import Pinecone
from dotenv import load_dotenv

# Load environment variables
load_dotenv()


def create_new_index():
    """Create a new Pinecone index with 768 dimensions for Google embeddings"""

    # Initialize Pinecone
    pc = Pinecone(
        api_key=os.getenv(
            "PINECONE_API_KEY",
            "pcsk_6pThNN_JarDvKYKmRJEL7XYexctgo5jXPb5uZs212ptoymFZu3SEApkNHJfwrnyy3ECAtX",
        )
    )

    # New index name for 768-dimensional embeddings
    index_name = "ai-agent-768"

    try:
        # Check if index already exists
        existing_indexes = pc.list_indexes()
        index_names = [idx.name for idx in existing_indexes]

        if index_name in index_names:
            print(f"✅ Index '{index_name}' already exists!")
            return index_name

        # Create new index with 768 dimensions
        print(f"🔨 Creating new Pinecone index: {index_name}")
        print(f"📏 Dimensions: 768 (for Google embeddings)")
        print(f"📊 Metric: cosine")

        pc.create_index(
            name=index_name,
            dimension=768,  # Match Google embedding dimensions
            metric="cosine",
            spec={"serverless": {"cloud": "aws", "region": "us-east-1"}},
        )

        print(f"✅ Successfully created index: {index_name}")
        print(f"💡 Update your .env file to use: PINECONE_INDEX_NAME={index_name}")

        return index_name

    except Exception as e:
        print(f"❌ Error creating index: {str(e)}")
        return None


def list_existing_indexes():
    """List all existing Pinecone indexes"""
    pc = Pinecone(
        api_key=os.getenv(
            "PINECONE_API_KEY",
            "pcsk_6pThNN_JarDvKYKmRJEL7XYexctgo5jXPb5uZs212ptoymFZu3SEApkNHJfwrnyy3ECAtX",
        )
    )

    try:
        indexes = pc.list_indexes()
        print("📋 Existing Pinecone indexes:")
        for idx in indexes:
            print(f"  - {idx.name} ({idx.dimension} dimensions, {idx.metric} metric)")
    except Exception as e:
        print(f"❌ Error listing indexes: {str(e)}")


if __name__ == "__main__":
    print("🔍 Checking existing indexes...")
    list_existing_indexes()

    print("\n" + "=" * 50)

    new_index = create_new_index()
    if new_index:
        print(f"\n🎉 Index creation completed!")
        print(f"📝 Next steps:")
        print(f"   1. Update your .env file: PINECONE_INDEX_NAME={new_index}")
        print(f"   2. Run upload_faq_to_pinecone.py again")
