import os
import sys

# Add the parent directory (backend) to the Python path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from utils.embedder import get_embeddings
from utils.pdf_loader import load_pdf
from utils.pinecone_client import upsert_embeddings


def ingest_faq_pdf_to_pinecone(file_path):
    chunks = load_pdf(file_path)
    embeddings = get_embeddings(chunks)
    upsert_embeddings(embeddings)
    print("✅ FAQ uploaded to Pinecone successfully!")


if __name__ == "__main__":
    ingest_faq_pdf_to_pinecone(
        "../faq_docs/faq.pdf"
    )  # Path relative to ingest directory
