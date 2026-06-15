from pydantic import BaseModel
from typing import Optional

class QuestionCreate(BaseModel):
    title: str
    body: str
    tags: list[str] = []

class QuestionOut(BaseModel):
    id: str
    title: str
    body: str
    tags: list[str]
    author_id: str
    author_username: str
    answer_count: int = 0
    created_at: str
