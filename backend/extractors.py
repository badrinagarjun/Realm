import pdfplumber
from pptx import Presentation
from typing import List
import os

class DocumentExtractor:
    @staticmethod
    def extract_pdf(file_path: str) -> str:
        text = ""
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
        return text
    
    @staticmethod
    def extract_pptx(file_path: str) -> str:
        text = ""
        prs = Presentation(file_path)
        for slide in prs.slides:
            for shape in slide.shapes:
                if hasattr(shape, "text"):
                    text += shape.text + "\n"
        return text
    
    @staticmethod
    def extract_txt(file_path: str) -> str:
        with open(file_path, 'r', encoding='utf-8') as f:
            return f.read()
    
    @staticmethod
    def extract_text(file_path: str) -> str:
        ext = os.path.splitext(file_path)[1].lower()
        
        if ext == '.pdf':
            return DocumentExtractor.extract_pdf(file_path)
        elif ext == '.pptx':
            return DocumentExtractor.extract_pptx(file_path)
        elif ext == '.txt':
            return DocumentExtractor.extract_txt(file_path)
        else:
            raise ValueError(f"Unsupported file type: {ext}")
