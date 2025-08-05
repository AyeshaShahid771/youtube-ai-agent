import fitz  # PyMuPDF


def load_pdf(file_path, chunk_size=300):
    doc = fitz.open(file_path)
    full_text = "\n".join([page.get_text() for page in doc])
    doc.close()

    # Simple chunking logic
    return [full_text[i : i + chunk_size] for i in range(0, len(full_text), chunk_size)]
