from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import os
from groq import Groq
from pathlib import Path

# Load environment variables from .env file
env_path = Path(__file__).parent / ".env"
load_dotenv(dotenv_path=env_path)

app = FastAPI(title="Nudge AI - Adaptive Study Copilot")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Groq client
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

# Models
class StudyQuery(BaseModel):
    topic: str
    difficulty: str = "intermediate"
    context: str = ""

class StudyResponse(BaseModel):
    explanation: str
    examples: list
    next_steps: str

# Routes
@app.get("/")
async def root():
    return {"message": "Nudge AI Backend is running"}

@app.post("/api/study")
async def get_study_help(query: StudyQuery):
    """Get AI-powered study assistance using Llama 3 via Groq"""
    
    prompt = f"""You are an adaptive study copilot helping students learn.

Topic: {query.topic}
Difficulty Level: {query.difficulty}
{"Additional Context: " + query.context if query.context else ""}

Please provide:
1. A clear explanation
2. 2-3 practical examples
3. Next steps for deeper learning"""

    message = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        max_tokens=1024,
        messages=[
            {"role": "user", "content": prompt}
        ]
    )
    
    response_text = message.choices[0].message.content
    
    return {
        "explanation": response_text[:500],
        "examples": ["Example 1", "Example 2"],
        "next_steps": "Continue practicing"
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
