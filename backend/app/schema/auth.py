from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class RegisterRequest(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8)
    confirm_password: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    name: str
    email: EmailStr


class InterviewCreate(BaseModel):
    role: str = Field(min_length=1, max_length=100)
    difficulty: str = Field(min_length=1, max_length=30)
    number_of_questions: int = Field(ge=1, le=20)


class AnswerCreate(BaseModel):
    question_id: str
    answer: str = Field(min_length=1, max_length=20000)


class InterviewResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    role: str
    difficulty: str
    status: str
    started_at: datetime
    completed_at: datetime | None
    Number_of_Question: int


class QuestionResponse(BaseModel):
    id: str
    question_number: int
    question: str


class ReportResponse(BaseModel):
    overall_score: float
    metrics: dict
    summary: str
    recommendations: list


class InterviewDetailResponse(InterviewResponse):
    questions: list[dict]
    report: ReportResponse | None
