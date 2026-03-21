import os
from motor.motor_asyncio import AsyncIOMotorClient # Creates a connection to my MongoDB Atlas database.
from dotenv import load_dotenv

load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI")

client = AsyncIOMotorClient(MONGODB_URI) # Creates the actual connection to MongoDB using the URI.
db = client.gmail_agent # Selects the database called 'gmail_agent' inside my MongoDB cluster.

users_collection = db.users # Stores each user's Google token and settings.
summaries_collection = db.summaries # Stores all the email summaries the agent generates.
activity_collection = db.activity # Stores a log of every decision the agent makes.
processed_collection = db.processed # Stores the ids of emails that have already been processed by the agent.