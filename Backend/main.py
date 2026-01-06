from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
import uvicorn
import os
from pathlib import Path
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from sqlalchemy import text
from app.core.database import engine, Base
from app.api.api_v1.api import api_router
from app.core.logging_config import setup_logging

# Setup logging
setup_logging()

# Create upload directories
upload_dir = Path(settings.UPLOAD_DIR)
upload_dir.mkdir(exist_ok=True)
(upload_dir / "products").mkdir(exist_ok=True)
(upload_dir / "custom_designs").mkdir(exist_ok=True)

# Schema guard: ensure new columns exist for custom design cart items
def ensure_schema_patches():
        with engine.begin() as conn:
                conn.execute(text("ALTER TABLE cart_items ADD COLUMN IF NOT EXISTS custom_design_id BIGINT"))
                conn.execute(text("ALTER TABLE cart_items ADD COLUMN IF NOT EXISTS status VARCHAR(30)"))
                # Add FK only if column exists; IF NOT EXISTS is not supported for FK, so guard with try/except
                try:
                        conn.execute(text(
                                "ALTER TABLE cart_items ADD CONSTRAINT IF NOT EXISTS cart_items_custom_design_id_fkey "
                                "FOREIGN KEY (custom_design_id) REFERENCES custom_designs(id) ON DELETE SET NULL"
                        ))
                except Exception:
                        pass

# Run schema patch before app init
ensure_schema_patches()

# Create FastAPI application
app = FastAPI(
    title="Dekorillo API",
    description="Dekorillo E-commerce API Backend",
    version="1.0.0",
    openapi_url="/api/v1/openapi.json",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Health check endpoint
@app.get("/health")
async def health_check():
    return {"status": "OK", "message": "Dekorillo API is running"}

# Include API router
app.include_router(api_router, prefix="/api/v1")

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    return JSONResponse(
        status_code=500,
        content={"message": "Internal server error", "detail": str(exc)}
    )

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.ENVIRONMENT == "development"
    )