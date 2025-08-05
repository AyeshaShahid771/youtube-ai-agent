import os
import sys

# Add the parent directory (backend) to the Python path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv
from pinecone import Pinecone

# Load environment variables
load_dotenv()


def test_pinecone_connection():
    """Test Pinecone connection and list available indexes"""

    try:
        # Initialize Pinecone with v3.x API
        pc = Pinecone(api_key=os.getenv("PINECONE_API_KEY"))

        print("✅ Successfully connected to Pinecone")
        print(f"🔑 API Key: {os.getenv('PINECONE_API_KEY')[:20]}...")

        # List available indexes
        indexes = pc.list_indexes()
        index_names = [idx.name for idx in indexes]
        print(f"\n📋 Available indexes: {index_names}")

        # Test specific index
        target_index = os.getenv("PINECONE_INDEX_NAME", "ai-agent")
        if target_index in index_names:
            print(f"✅ Found target index: {target_index}")

            # Try to connect to the index
            index = pc.Index(target_index)
            stats = index.describe_index_stats()
            print(f"📊 Index stats: {stats}")

        else:
            print(f"❌ Target index '{target_index}' not found")
            print(f"💡 Available indexes: {index_names}")
            print(f"💡 Make sure your index name matches exactly")

    except Exception as e:
        print(f"❌ Error connecting to Pinecone: {str(e)}")
        print(f"💡 Check your API key and environment settings")


if __name__ == "__main__":
    test_pinecone_connection()
