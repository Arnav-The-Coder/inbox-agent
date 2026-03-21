import os
import json
import secrets
import hashlib
import base64
from fastapi import APIRouter
from fastapi.responses import RedirectResponse
from googleapiclient.discovery import build
from google_auth_oauthlib.flow import Flow
from database import users_collection
from dotenv import load_dotenv
import json
import tempfile

load_dotenv()

# Load credentials from environment variable on Render, fall back to file locally.
credentials_json = os.getenv("GOOGLE_CREDENTIALS_WEB")
if credentials_json:
    # Write to a temp file because Flow requires a file path
    tmp = tempfile.NamedTemporaryFile(mode='w', suffix='.json', delete=False)
    tmp.write(credentials_json)
    tmp.close()
    CREDENTIALS_FILE = tmp.name
else:
    CREDENTIALS_FILE = "credentials_web.json"

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:8000")

# Allows HTTP instead of HTTPS for local development. On Render this won't be needed since it uses HTTPS automatically.
os.environ["OAUTHLIB_INSECURE_TRANSPORT"] = "1"

# Groups related routes together in a separate file.
router = APIRouter()

SCOPES = [
    "https://www.googleapis.com/auth/gmail.modify",
    "https://www.googleapis.com/auth/documents",
    "https://www.googleapis.com/auth/drive.file",
    "openid",
    "https://www.googleapis.com/auth/userinfo.email"
]

# Temporarily stores the code verifier for each login attempt, mapping state to verifier so it can be retrieved in the callback.
pending_verifiers = {}

def generate_code_verifier():
    # Generates a random 64 character string that acts as a secret proof that the login request came from this app.
    return secrets.token_urlsafe(64)

def generate_code_challenge(verifier):
    # Hashes the verifier using SHA256 then base64 encodes it. This is safe to send to Google because it cannot be reversed back to the original verifier.
    digest = hashlib.sha256(verifier.encode()).digest()
    return base64.urlsafe_b64encode(digest).rstrip(b'=').decode()

"""
    Creates a Flow object using your web credentials. redirect_uri tells Google where to 
    send the user after they log in — must exactly match what was put in Google Cloud 
    Console.
"""
@router.get("/auth/login")
async def login():
    flow = Flow.from_client_secrets_file(
        CREDENTIALS_FILE,
        scopes=SCOPES,
        redirect_uri=f"{BACKEND_URL}/auth/callback"
    )

    # Generates a code verifier and its hashed challenge for PKCE security.
    code_verifier = generate_code_verifier()
    code_challenge = generate_code_challenge(code_verifier)

    # Generates the Google login URL.
    auth_url, state = flow.authorization_url(
        access_type="offline", # Gives you a refresh token so the agent can run even when the user isn't actively using the app.
        include_granted_scopes="true", # Carries over any permissions the user already granted.
        prompt="consent", # Always shows the consent screen, ensures you get a refresh token every time.
        code_challenge=code_challenge, # Sends the hashed challenge to Google so it can verify the callback came from this app.
        code_challenge_method="S256" # Tells Google you are using SHA256 hashing for the challenge.
    )

    # Stores the verifier temporarily using state as the key so it can be retrieved when Google redirects back.
    pending_verifiers[state] = code_verifier
    return RedirectResponse(auth_url) # Sends the user to Google's login page.

# Google redirects back here after the user logs in.
@router.get("/auth/callback")
async def callback(code: str, state: str):
    # Retrieves and removes the verifier from the temporary store using the state Google sent back.
    code_verifier = pending_verifiers.pop(state, None)

    flow = Flow.from_client_secrets_file(
        CREDENTIALS_FILE,
        scopes=SCOPES,
        redirect_uri=f"{BACKEND_URL}/auth/callback",
        state=state
    )

    # Sends both the code and the original verifier to Google. Google hashes the verifier and checks it matches the challenge sent earlier, then returns the token.
    flow.fetch_token(code=code, code_verifier=code_verifier)
    credentials = flow.credentials

    # Uses the credentials to call Google's userinfo API and get the user's email address. This is how you identify who just logged in.
    user_info_service = build("oauth2", "v2", credentials=credentials)
    user_info = user_info_service.userinfo().get().execute()
    email = user_info["email"]

    """
        Saves or updates the user in MongoDB. Breaking this down:
        - {"email": email} — finds a user with this email.
        - $set — updates these fields.
        - upsert=True — if no user exists with this email, create one automatically.
        - is_active: True — marks this user's agent as active.
    """
    await users_collection.update_one(
        {"email": email},
        {"$set": {
            "email": email,
            "token": json.loads(credentials.to_json()),
            "is_active": True
        }},
        upsert=True
    )
    # After saving the user, redirect them to the React dashboard.
    return RedirectResponse(f"{FRONTEND_URL}/auth/success?email={email}")