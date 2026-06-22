import os
import sys

def extract_pdf_text():
    pdf_path = r"c:\Users\Usuario\Desktop\pttp_project\docs\Costos Teleférico Doppelmayr Cundinamarca.pdf"
    txt_path = r"c:\Users\Usuario\Desktop\pttp_project\docs\Costos_Teleferico_text.txt"
    
    print(f"Checking if PDF exists at {pdf_path}...")
    if not os.path.exists(pdf_path):
        print("PDF file not found!")
        return
        
    try:
        import pypdf
        print("Using pypdf...")
        reader = pypdf.PdfReader(pdf_path)
        text = ""
        for i, page in enumerate(reader.pages):
            text += f"--- PAGE {i+1} ---\n"
            text += page.extract_text() + "\n"
        with open(txt_path, "w", encoding="utf-8") as f:
            f.write(text)
        print(f"Success! Text saved to {txt_path}")
        return
    except ImportError:
        print("pypdf not installed.")
        
    try:
        import PyPDF2
        print("Using PyPDF2...")
        reader = PyPDF2.PdfReader(pdf_path)
        text = ""
        for i, page in enumerate(reader.pages):
            text += f"--- PAGE {i+1} ---\n"
            text += page.extract_text() + "\n"
        with open(txt_path, "w", encoding="utf-8") as f:
            f.write(text)
        print(f"Success! Text saved to {txt_path}")
        return
    except ImportError:
        print("PyPDF2 not installed.")

    try:
        import fitz  # PyMuPDF
        print("Using PyMuPDF (fitz)...")
        doc = fitz.open(pdf_path)
        text = ""
        for i, page in enumerate(doc):
            text += f"--- PAGE {i+1} ---\n"
            text += page.get_text() + "\n"
        with open(txt_path, "w", encoding="utf-8") as f:
            f.write(text)
        print(f"Success! Text saved to {txt_path}")
        return
    except ImportError:
        print("fitz not installed.")

    print("No PDF parsing libraries found. Let's try installing pypdf...")
    import subprocess
    subprocess.check_call([sys.executable, "-m", "pip", "install", "pypdf"])
    
    # Try again with pypdf
    import pypdf
    reader = pypdf.PdfReader(pdf_path)
    text = ""
    for i, page in enumerate(reader.pages):
        text += f"--- PAGE {i+1} ---\n"
        text += page.extract_text() + "\n"
    with open(txt_path, "w", encoding="utf-8") as f:
        f.write(text)
    print(f"Success! Text saved to {txt_path}")

if __name__ == "__main__":
    extract_pdf_text()
