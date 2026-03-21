from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from auth import router as auth_router
from database import users_collection
from dotenv import load_dotenv
from contextlib import asynccontextmanager
from routes import router as routes_router
import asyncio
from worker import run_worker
import os

load_dotenv()

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:8000")

# Functions that have a setup phase and a teardown phase. FastAPI uses this pattern for startup and shutdown logic.
@asynccontextmanager
#Defines the lifespan function. FastAPI calls this when the server starts and stops. The app parameter is your FastAPI instance passed in automatically.
async def lifespan(app: FastAPI):
    # Starts your background worker as an async task when the server boots up. Everything before yield runs on startup.
    asyncio.create_task(run_worker())
    yield

app = FastAPI(lifespan=lifespan, redirect_slashes=False)

app.include_router(auth_router) # This is the router we created in auth.py.
app.include_router(routes_router) # This is the router we created in router.py.

"""
Imports CORS middleware. CORS stands for Cross-Origin Resource Sharing — it's a browser 
security feature that blocks requests from one domain to another by default. The React app 
runs on localhost:5173 and the FastAPI runs on localhost:8000 — without CORS enabled the 
browser would block every request the React app makes to the API.
"""

# Creates FastAPI application instance.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_URL", "http://localhost:5173")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# This is a decorator — it tells FastAPI 'when someone makes a GET request to the / route, run the function below.'
@app.get("/")
async def root():
    return {"status": "Gmail Agent API is running"}