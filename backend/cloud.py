import os
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from google.auth.transport.requests import Request
from googleapiclient.discovery import build
from datetime import datetime
from dotenv import load_dotenv
from email.mime.text import MIMEText
import base64
import re

load_dotenv()

"""
    OAuth is a system that lets a user give an app permission to access their account without
    giving the app their password.

    credentials.json - this identifies my app to Google. Think of it as my app's ID card.

    token.json - this identifies the user who logged in. It gets created the first time someone
                 logs in through the browser. Next time they run the app, it loads this file 
                 instead of opening the browser again. It expires eventually, which is why 
                 the code checks if it's still valid.
"""

# Telling Google what our app can do. gmail.modify means read, label, and draft emails.
SCOPES = [
    "https://www.googleapis.com/auth/gmail.modify",
    "https://www.googleapis.com/auth/documents",
    "https://www.googleapis.com/auth/drive.file"
]

def get_services():
    creds = None

    if os.path.exists("token.json"):
        # Built-in method that reads token.json and turns it into a credential object my code can use.
        creds = Credentials.from_authorized_user_file("token.json", SCOPES)

    if not creds or not creds.valid:
        # If the user has a refresh token (which Google gives automatically), the user is given a new token without opening the browser.
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            # Opens a local server on my machine and Google captures the token. This only runs the very first time.
            flow = InstalledAppFlow.from_client_secrets_file("credentials.json", SCOPES)
            creds = flow.run_local_server(port=0) # port=0 means Python picks any available port automatically.

        # Saves the token to disk so next time the browser doesn't open.
        with open("token.json", "w") as token:
            token.write(creds.to_json())

    gmail_service = build("gmail", "v1", credentials=creds) # Creates a service object that will be used for every API call.
    docs_service = build("docs", "v1", credentials=creds)
    return gmail_service, docs_service

def get_email_body(email):
    body = ""
    payload = email.get("payload", {}) # The container that holds the actual email content.

    if "parts" in payload:
        for part in payload["parts"]:
            if part["mimeType"] == "text/plain":
                data = part["body"].get("data", "")
                body = base64.urlsafe_b64decode(data).decode("utf-8")
                break
    elif "body" in payload: # Some emails don't have multiply parts, just a body.
        data = payload["body"].get("data", "")
        body = base64.urlsafe_b64decode(data).decode("utf-8")

    # Strip excessive whitespace.
    body = re.sub(r'\s+', ' ', body).strip() # \s+ means one or more whitespace characters.

    # Truncate to 500 chars, which is enough context and not too expensive.
    return body[:500]

def fetch_unread_emails(service, max_emails=25):
    # .users() - Navigates to the user-related resources of the API.
    # .messages() - Specifies that you want to act upon messages (emails) rather than threads, labels, or settings.
    # .list() - The specific API method called to retrieve a list of messages.
    results = service.users().messages().list(
        userId="me", # Must specifiy which user's inbox to query. 'me' is a special value used to indicate the authenticated user.
        q="is:unread in:inbox category:primary",
        maxResults=max_emails
    ).execute()

    messages = results.get("messages", [])
    emails = []

    for message in messages:
        email = service.users().messages().get(
            userId="me",
            id=message["id"],
            format="full"
        ).execute()

        headers = email["payload"]["headers"]
        subject = ""
        sender = ""

        for header in headers:
            if header["name"] == "Subject":
                subject = header["value"]
            if header["name"] == "From":
                sender = header["value"]

        emails.append({
            "id": message["id"],
            "subject": subject,
            "sender": sender,
            "body": get_email_body(email)
        })

    return emails

"""
    MIME stands for Multipurpose Internet Mail Extensions. It's actually a standard format 
    that emails have used since the early days of the internet, long before AI or Gmail 
    existed. It defines how an email is structured — the headers like To, Subject, From, and 
    the body all need to be formatted in a specific way before any email server will accept 
    them.

    Gmail requires Base64 because it's transmitting the email as JSON over HTTP, and raw email
    format contains special characters that would break JSON. Base64 converts it to a safe 
    string of standard characters.
"""

def create_draft(service, to, subject, body):
    message = MIMEText(body)
    message["to"] = to
    message["subject"] = subject

    encoded = base64.urlsafe_b64encode(message.as_bytes()).decode()

    draft = service.users().drafts().create(
        userId="me",
        body={"message": {"raw": encoded}}
    ).execute()

    return draft

def create_doc(service, title):
    doc = service.documents().create(
        body={"title": title}
    ).execute()
    return doc["documentId"]

def append_summary_to_doc(service, id, summary):
    service.documents().batchUpdate(
        documentId=id,
        body={"requests": [
            {
                "insertText": {
                    "location": {"index": 1},
                    "text": f"--- {datetime.now().strftime("%B %d %Y %I:%M %p")} ---\nSender: {summary["sender"]}\nTopic: {summary["topic"]}\nSummary: {summary["summary"]}\n\n"
                }
            }
        ]}
    ).execute()

def save_doc_id(id):
    with open(".env", "a") as f:
        f.write(f"\nGOOGLE_DOC_ID={id}")