from pydantic import BaseModel

class AnswerCreate(BaseModel):
    body: str

class AnswerOut(BaseModel):
    id: str
    body: str
    question_id: str
    author_id: str
    author_username: str
    upvotes: int = 0
    downvotes: int = 0
    created_at: str
