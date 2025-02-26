from PyPDF2 import PdfReader
from docx import Document

def extract_text_from_pdf(file_path):
    reader = PdfReader(file_path)
    text = ""
    for page in reader.pages:
        text += page.extract_text()
    return text

def extract_text_from_docx(file_path):
    doc = Document(file_path)
    text = "\n".join([para.text for para in doc.paragraphs])
    return text

#docx_text = extract_text_from_docx("your_file.docx")
pdf_text = extract_text_from_docx("/Users/hayoungjung/cse482a/Resume/sample-resumes/Hayoung_Jung_Resume_2019.docx")
print(pdf_text)