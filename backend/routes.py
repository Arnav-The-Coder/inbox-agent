from fastapi import APIRouter, HTTPException
from database import users_collection, summaries_collection, activity_collection

router = APIRouter()

"""
    All the return statements in the functions return only what is necessary to the frontend.
    None of them return the token of the user to the fronted, that would be a security risk.
"""

@router.get("/api/user/{email}")
async def get_user(email: str):
    user = await users_collection.find_one({ "email": email })
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "email": user["email"],
        "is_active": user.get("is_active", False),
        "doc_id": user.get("doc_id", None)
    }

@router.get("/api/summaries/{email}")
async def get_summaries(email: str):
    summaries = await summaries_collection.find(
        {"user_email": email}
    ).sort("_id", -1).to_list(length=20) # .sort("_id", -1) sorts by MongoDB's built-in ID field in descending order — since IDs are generated chronologically this gives you newest first.
    for summary in summaries:
        # MongoDB's _id field is a special ObjectId type that JSON can't serialize. Converting it to a string fixes that — without this line FastAPI would crash trying to return the response.
        summary["_id"] = str(summary["_id"])
    return summaries

@router.get("/api/activity/{email}")
async def get_activity(email: str):
    activity = await activity_collection.find(
        {"user_email": email}
    ).sort("_id", -1).to_list(length=50)
    for item in activity:
        item["_id"] = str(item["_id"])
    return activity

@router.post("/api/user/{email}/toggle")
async def toggle_agent(email: str):
    user = await users_collection.find_one({"email": email})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    new_status = not user.get("is_active", False)
    await users_collection.update_one(
        {"email": email},
        {"$set": {"is_active": new_status}}
    )
    return {"is_active": new_status}