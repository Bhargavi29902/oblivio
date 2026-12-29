
from fastapi import FastAPI

app = FastAPI(
    title="Oblivio API",
    description="AI-powered personal digital intelligence platform",
    version="0.1.0"
)


@app.get("/")
async def root():
    return {
        "message": "Welcome to Oblivio API",
        "status": "running",
        "version": "0.1.0"
    }


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "Oblivio Backend"
    }
