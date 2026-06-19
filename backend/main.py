from fastapi import FastAPI
from database import engine, Base

from models.user import User
from models.document import Document
from models.signature import Signature

from routers.auth import router as auth_router
from routers.documents import router as document_router
from routers.signatures import router as signature_router

Base.metadata.create_all(bind=engine)

app = FastAPI()
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api/auth", tags=["Authentication"])
app.include_router(document_router, prefix="/api/docs", tags=["Documents"])
app.include_router(signature_router, prefix="/api/signatures", tags=["Signatures"])

@app.get("/")
def home():
    return {"message": "Document Signature App Backend Running"}