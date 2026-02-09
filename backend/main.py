from fastapi import FastAPI, Response, Request
from fastapi.middleware.cors import CORSMiddleware
from config.settings import settings
from config.database import engine, Base
from auth.router import router as auth_router
from content.router import router as content_router
from chat.router import router as chat_router
from agent_api.router import router as agent_router
from analytics_api.router import router as analytics_router
from features.router import router as features_router
import time

# Create database tables
Base.metadata.create_all(bind=engine)

# Initialize FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    description="TeachMind Intelligent Education System API",
    version="1.0.0",
)

# CORS Middleware
origins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
    "http://127.0.0.1:3000",
    "http://172.25.64.1:5173",
    "http://192.168.144.1:5173",
    "http://192.168.100.8:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router)
app.include_router(content_router)
app.include_router(chat_router)
app.include_router(agent_router)
app.include_router(analytics_router)
app.include_router(features_router)

# Health check
@app.get("/")
async def root():
    return {"message": "API IS LIVE", "time": time.time()}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
