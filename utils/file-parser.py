from PyPDF2 import PdfReader
from docx import Document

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
