import asyncio # Python's built-in async library.
from database import users_collection, summaries_collection, activity_collection, processed_collection
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from cloud import fetch_unread_emails, create_doc
from agent import agent
import os

# Processes one user's emails. Takes a user document from MongoDB as input. async because it makes database calls that need await.
async def process_user(user):
    try:
        # Reconstructs Google credentials from the token stored in MongoDB. Each user has their own token so each user gets their own credentials object.
        token = user["token"]
        creds = Credentials(
            token=token["token"],
            refresh_token=token["refresh_token"],
            token_uri=token["token_uri"],
            client_id=token["client_id"],
            client_secret=token["client_secret"]
        )

        # uilds the Gmail and Docs service objects, but now using each user's individual credentials instead of one hardcoded token file.
        gmail_service = build("gmail", "v1", credentials=creds)
        docs_service = build("docs", "v1", credentials=creds)

        # Checks if this user already has a Google Doc created. If not, creates one and saves the ID back to their MongoDB document.
        doc_id = user.get("doc_id")
        if not doc_id:
            doc_id = create_doc(docs_service, "Email Summaries")
            await users_collection.update_one(
                {"email": user["email"]},
                {"$set": {"doc_id": doc_id}}
            )
        
        # Fetches unread primary inbox emails for this user.
        emails = fetch_unread_emails(gmail_service)

        for email in emails:
            # Check if this email has already been processed for this user.
            already_processed = await processed_collection.find_one({
                "user_email": user["email"],
                "email_id": email["id"]
            })
            
            if already_processed:
                continue

            initial_state = {
                "emails": emails,
                "gmail_service": gmail_service,
                "docs_service": docs_service,
                "doc_id": doc_id,
                "decision": "",
                "summary": {},
                "draft": {},
                "email": email
            }

            result = agent.invoke(initial_state)

            # Mark this email as processed so it never gets processed again.
            await processed_collection.insert_one({
                "user_email": user["email"],
                "email_id": email["id"]
            })

            # Saves every agent decision to MongoDB.
            await activity_collection.insert_one({
                "user_email": user["email"],
                "subject": email["subject"],
                "sender": email["sender"],
                "decision": result["decision"]
            })

            # Only saves a summary document if this email was actually summarized — the if check prevents saving empty summaries for drafted or ignored emails.
            if result["summary"]:
                await summaries_collection.insert_one({
                    "user_email": user["email"],
                    "topic": result["summary"].get("topic", ""),
                    "sender": result["summary"].get("sender", ""),
                    "summary": result["summary"].get("summary", "")
                })

            # Waits 2 seconds between emails to avoid hitting Groq's rate limit. await means it doesn't block other things from running while waiting.
            await asyncio.sleep(2)

    except Exception as e:
        print(f"Error processing user {user['email']}: {e}")

async def run_worker():
    print("Worker started...")
    while True:
        # to_list(length=100) converts the MongoDB cursor to a Python list — can't iterate a MongoDB cursor directly with async. length=100 means maximum 100 users per run.
        users = await users_collection.find({"is_active": True}).to_list(length=100)
        for user in users:
            await process_user(user)
        await asyncio.sleep(300)