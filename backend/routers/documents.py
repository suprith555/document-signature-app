from fastapi.responses import FileResponse
import os
import shutil
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session

from database import SessionLocal
from models.document import Document

router = APIRouter()

UPLOAD_DIR = "uploads"


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/upload")
def upload_document(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")

    file_path = os.path.join(UPLOAD_DIR, file.filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    new_doc = Document(
        filename=file.filename,
        filepath=file_path,
        uploaded_by=1
    )

    db.add(new_doc)
    db.commit()
    db.refresh(new_doc)

    return {
        "message": "PDF uploaded successfully",
        "document_id": new_doc.id,
        "filename": new_doc.filename
    }


@router.get("/")
def get_documents(db: Session = Depends(get_db)):
    documents = db.query(Document).all()
    return documents


@router.get("/{doc_id}")
def get_document(doc_id: int, db: Session = Depends(get_db)):
    document = db.query(Document).filter(Document.id == doc_id).first()

    if not document:
        raise HTTPException(status_code=404, detail="Document not found")

    return document
@router.get("/download-signed/{filename}")
def download_signed_pdf(filename: str):
    file_path = f"signed_docs/{filename}"

    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Signed file not found")

    return FileResponse(
        path=file_path,
        filename=filename,
        media_type="application/pdf"
    )
@router.get("/preview/{filename}")
def preview_pdf(filename: str):
    file_path = f"uploads/{filename}"

    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="PDF not found")

    return FileResponse(
        path=file_path,
        media_type="application/pdf"
    )
@router.delete("/{doc_id}")
def delete_document(doc_id: int, db: Session = Depends(get_db)):
    document = db.query(Document).filter(Document.id == doc_id).first()

    if not document:
        raise HTTPException(status_code=404, detail="Document not found")

    if os.path.exists(document.filepath):
        os.remove(document.filepath)

    signed_path = f"signed_docs/signed_{document.filename}"
    if os.path.exists(signed_path):
        os.remove(signed_path)

    db.delete(document)
    db.commit()

    return {"message": "Document deleted successfully"}