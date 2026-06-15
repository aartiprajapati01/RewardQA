from fastapi import APIRouter, HTTPException, Depends
from app.database import get_db
from app.core.security import get_current_user
from app.models.question import QuestionCreate
from bson import ObjectId
from datetime import datetime

router = APIRouter(prefix="/api/questions", tags=["questions"])


def serialize_q(q):
    return {
        "id": str(q["_id"]),
        "title": q["title"],
        "body": q["body"],
        "tags": q.get("tags", []),
        "author_id": q["author_id"],
        "author_username": q["author_username"],
        "answer_count": q.get("answer_count", 0),
        "created_at": q.get("created_at", ""),
    }


@router.get("")
async def list_questions(skip: int = 0, limit: int = 20):
    db = get_db()
    cursor = db["questions"].find().sort("created_at", -1).skip(skip).limit(limit)
    result = []
    async for q in cursor:
        result.append(serialize_q(q))
    return result


@router.post("")
async def create_question(data: QuestionCreate, current_user=Depends(get_current_user)):
    db = get_db()
    question = {
        "title": data.title,
        "body": data.body,
        "tags": data.tags,
        "author_id": str(current_user["_id"]),
        "author_username": current_user["username"],
        "answer_count": 0,
        "created_at": datetime.utcnow().isoformat(),
    }
    result = await db["questions"].insert_one(question)
    question["id"] = str(result.inserted_id)
    return question


@router.get("/{question_id}")
async def get_question(question_id: str):
    db = get_db()
    q = await db["questions"].find_one({"_id": ObjectId(question_id)})
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    return serialize_q(q)


@router.delete("/{question_id}")
async def delete_question(question_id: str, current_user=Depends(get_current_user)):
    db = get_db()
    q = await db["questions"].find_one({"_id": ObjectId(question_id)})
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    if q["author_id"] != str(current_user["_id"]):
        raise HTTPException(status_code=403, detail="Not authorized")
    await db["questions"].delete_one({"_id": ObjectId(question_id)})
    return {"detail": "Deleted"}
