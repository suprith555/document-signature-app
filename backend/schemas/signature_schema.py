from pydantic import BaseModel

class SignatureCreate(BaseModel):
    doc_id: int
    user_id: int
    x: float
    y: float
    page: int