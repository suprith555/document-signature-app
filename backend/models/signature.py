from sqlalchemy import Column, Integer, Float, String, ForeignKey
from database import Base

class Signature(Base):
    __tablename__ = "signatures"

    id = Column(Integer, primary_key=True, index=True)
    doc_id = Column(Integer, ForeignKey("documents.id"))
    user_id = Column(Integer, ForeignKey("users.id"))
    x = Column(Float, nullable=False)
    y = Column(Float, nullable=False)
    page = Column(Integer, nullable=False)
    status = Column(String, default="pending")