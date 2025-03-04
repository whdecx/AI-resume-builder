from PyPDF2 import PdfReader
from docx import Document
import os

"""
Extracts the text from the provided PDF input file_path and returns the extracted string text

Input:
- file_path: path of the PDF file. Must be PDF.
Output:
- text: extracted string text
"""
def extract_text_from_pdf(file_path):
    reader = PdfReader(file_path)
    text = ""
    for page in reader.pages:
        text += page.extract_text()
    return text

"""
Extracts the text from the provided Word Doc input file_path and returns the extracted string text

Input:
- file_path: path of the Word Doc file. Must be Word Doc.
Output:
- text: extracted string text
"""
def extract_text_from_docx(file_path):
    doc = Document(file_path)
    text = "\n".join([para.text for para in doc.paragraphs])
    return text

"""
General function that routes to either PDF or Word Doc based on the
file string

Input:
- file_path: path of the file.
Output:
- text: extracted string text
"""
def extract_text_generic(file_path):
    if not isinstance(file_path, str) or not file_path:
        return "Invalid file path. Check your internal code."
    
    # Extract file extension from full file path
    ext = os.path.splitext(os.path.basename(file_path))[1].lower()
    
    if ext == ".pdf":
        return extract_text_from_pdf(file_path)
    elif ext in (".doc", ".docx"):
        return extract_text_from_docx(file_path)
    else:
        return "Unknown File type. Please provide PDF or Word Doc."