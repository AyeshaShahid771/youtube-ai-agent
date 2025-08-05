import os
import sys

# Add the parent directory (backend) to the Python path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

print("Testing Pinecone import...")

try:
    import pinecone

    print(f"✅ Successfully imported pinecone")
    print(
        f"📦 Pinecone version: {pinecone.__version__ if hasattr(pinecone, '__version__') else 'Unknown'}"
    )
    print(
        f"📋 Available attributes: {[attr for attr in dir(pinecone) if not attr.startswith('_')]}"
    )

    # Test specific imports
    try:
        from pinecone import Pinecone

        print("✅ Can import Pinecone class")
    except ImportError as e:
        print(f"❌ Cannot import Pinecone class: {e}")

    try:
        from pinecone.grpc import PineconeGRPC

        print("✅ Can import PineconeGRPC class")
    except ImportError as e:
        print(f"❌ Cannot import PineconeGRPC class: {e}")

except Exception as e:
    print(f"❌ Error importing pinecone: {e}")
