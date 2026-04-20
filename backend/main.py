"""
main.py — FastAPI application entry point.

Registers all routers, configures CORS, and manages the MongoDB
lifespan connection so the database is available app-wide.
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

from routes import analyze, domain, company

load_dotenv()

# ─── MongoDB lifespan ────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Connect to MongoDB on startup; close on shutdown."""
    mongo_url = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
    db_name   = os.getenv("MONGODB_DB",  "job_scam_detector")

    try:
        from motor.motor_asyncio import AsyncIOMotorClient
        client = AsyncIOMotorClient(mongo_url, serverSelectionTimeoutMS=3000)
        await client.admin.command("ping")          # quick connection test
        app.state.db = client[db_name]
        print(f"[OK] MongoDB connected -> {db_name}")
    except Exception as e:
        print(f"[WARN] MongoDB unavailable ({e}). Running in stateless mode.")
        app.state.db = None

    yield

    # Cleanup
    if hasattr(app.state, "db") and app.state.db is not None:
        app.state.db.client.close()
        print("[INFO] MongoDB connection closed.")


# ─── App factory ─────────────────────────────────────────────────

app = FastAPI(
    title="AI Job Scam Detector API",
    description="Detect fraudulent job postings using NLP, domain analysis, and company verification.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — allow the Vite dev server and any production origin
origins = [
    os.getenv("FRONTEND_URL", "http://localhost:5173"),
    "http://localhost:3000",
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routers ─────────────────────────────────────────────────────

app.include_router(analyze.router,  prefix="/api", tags=["Analysis"])
app.include_router(domain.router,   prefix="/api", tags=["Domain"])
app.include_router(company.router,  prefix="/api", tags=["Company"])


@app.get("/", tags=["Health"])
async def root():
    return {"status": "ok", "message": "AI Job Scam Detector API is running!"}
