import os
import fitz

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import SessionLocal
from models.signature import Signature
from models.document import Document
from schemas.signature_schema import SignatureCreate

router = APIRouter()

SIGNATURE_IMAGE = "assets/signature.png"


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/")
def create_signature(signature: SignatureCreate, db: Session = Depends(get_db)):
    new_signature = Signature(
        doc_id=signature.doc_id,
        user_id=signature.user_id,
        x=signature.x,
        y=signature.y,
        page=signature.page,
        status="pending"
    )

    db.add(new_signature)
    db.commit()
    db.refresh(new_signature)

    return {
        "message": "Signature position saved",
        "signature_id": new_signature.id
    }


@router.get("/{doc_id}")
def get_signatures(doc_id: int, db: Session = Depends(get_db)):
    signatures = db.query(Signature).filter(Signature.doc_id == doc_id).all()

    if not signatures:
        raise HTTPException(status_code=404, detail="No signatures found")

    return signatures


@router.post("/finalize/{doc_id}")
def finalize_signature(doc_id: int, db: Session = Depends(get_db)):
    signature = db.query(Signature).filter(Signature.doc_id == doc_id).first()

    if not signature:
        raise HTTPException(status_code=404, detail="Signature not found")

    document = db.query(Document).filter(Document.id == doc_id).first()

    if not document:
        raise HTTPException(status_code=404, detail="Document not found")

    if not os.path.exists(SIGNATURE_IMAGE):
        raise HTTPException(
            status_code=404,
            detail="Signature image not found. Put signature.png inside backend/assets/"
        )

    pdf = fitz.open(document.filepath)

    # Put signature on last page
    page = pdf[-1]
    page_width = page.rect.width
    page_height = page.rect.height

    # Professional bottom-right placement
    box_width = 220
    box_height = 95

    x = page_width - box_width - 60
    y = page_height - box_height - 70

    # Signature image
    image_rect = fitz.Rect(x + 20, y, x + 200, y + 55)
    page.insert_image(image_rect, filename=SIGNATURE_IMAGE)

    # Signature line
    page.draw_line(
        fitz.Point(x, y + 62),
        fitz.Point(x + box_width, y + 62),
        color=(0, 0, 0),
        width=0.7
    )

    # Professional text
    page.insert_text(
        (x + 20, y + 80),
        "Authorized Signature",
        fontsize=10,
        color=(0, 0, 0)
    )

    page.insert_text(
        (x + 20, y + 95),
        f"Document ID: {document.id}",
        fontsize=8,
        color=(0.3, 0.3, 0.3)
    )

    output_path = os.path.join(
        "signed_docs",
        f"signed_{document.filename}"
    )

    pdf.save(output_path)
    pdf.close()

    signature.status = "signed"
    db.commit()

    return {
        "message": "Signed PDF generated successfully with professional signature",
        "file": output_path
    }