import uuid
import logging
from datetime import datetime, timezone

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from .core.auth import create_access_token, get_current_user, hash_password, verify_password
from .core.config import Settings
from .core.database import Base, engine, get_db
from .Graph.graph import interview_graph
from .models.InterviewQuestions import InterviewQuestion
from .models.InterviewReport import InterviewReport
from .models.Interviews import Interview
from .models.QuestionAnswer import QuestionAnswer
from .models.User import User
from .schema.auth import (
    AnswerCreate,
    AuthResponse,
    InterviewCreate,
    InterviewDetailResponse,
    InterviewResponse,
    LoginRequest,
    RegisterRequest,
)

app = FastAPI(title="Nova AI Interviewer")
logger = logging.getLogger(__name__)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in Settings.FRONTEND_ORIGINS if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def create_database_tables():
    Base.metadata.create_all(bind=engine)


@app.get("/")
def home():
    return {"message": "Welcome to Nova AI Interviewer"}


@app.post("/api/register", status_code=status.HTTP_201_CREATED)
def register(data: RegisterRequest, db: Session = Depends(get_db)):
    if not data.name.strip():
        raise HTTPException(status_code=422, detail="Name cannot be blank.")
    if data.password != data.confirm_password:
        raise HTTPException(status_code=422, detail="Passwords do not match.")
    email = data.email.lower()
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    user = User(name=data.name.strip(), email=email, hashed_password=hash_password(data.password))
    db.add(user)
    db.commit()
    return {"message": "Account created successfully."}


@app.post("/api/login", response_model=AuthResponse)
def login(data: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email.lower()).first()
    if user is None or not verify_password(data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Email or password is incorrect.")
    return {
        "access_token": create_access_token({"sub": str(user.id)}),
        "token_type": "bearer",
        "name": user.name,
        "email": user.email,
    }


@app.post("/api/interviews", response_model=InterviewDetailResponse, status_code=201)
def create_interview(
    data: InterviewCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if not data.role.strip():
        raise HTTPException(status_code=422, detail="Role cannot be blank.")
    interview = Interview(
        id=str(uuid.uuid4()),
        user_id=user.id,
        role=data.role.strip(),
        difficulty=data.difficulty,
        Number_of_Question=data.number_of_questions,
    )
    opening = InterviewQuestion(
        id=str(uuid.uuid4()),
        interview_id=interview.id,
        question_number=1,
        question="Tell me about yourself and the experience you would bring to this role.",
    )
    db.add_all([interview, opening])
    db.commit()
    db.refresh(interview)
    return _interview_detail(interview, db)


@app.get("/api/interviews", response_model=list[InterviewResponse])
def list_interviews(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return (
        db.query(Interview)
        .filter(Interview.user_id == user.id)
        .order_by(Interview.started_at.desc())
        .all()
    )


@app.get("/api/interviews/{interview_id}", response_model=InterviewDetailResponse)
def get_interview(
    interview_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    interview = _owned_interview(interview_id, db, user)
    return _interview_detail(interview, db)


@app.post("/api/interviews/{interview_id}/answers")
def submit_answer(
    interview_id: str,
    data: AnswerCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    interview = _owned_interview(interview_id, db, user)
    if not data.answer.strip():
        raise HTTPException(status_code=422, detail="Answer cannot be blank.")
    if interview.status != "in_progress":
        raise HTTPException(status_code=409, detail="This interview has already been completed.")

    questions = (
        db.query(InterviewQuestion)
        .filter(InterviewQuestion.interview_id == interview.id)
        .order_by(InterviewQuestion.question_number)
        .all()
    )
    next_to_answer = next(
        (question for question in questions if question.answer is None),
        None,
    )
    if next_to_answer is None or next_to_answer.id != data.question_id:
        raise HTTPException(status_code=409, detail="This is not the current unanswered question.")

    previous_answers = []
    for question in questions:
        if question.id == next_to_answer.id:
            break
        if question.answer is not None:
            previous_answers.append(
                {
                    "question": question.question,
                    "answer": question.answer.answer,
                    "evaluation": question.answer.evaluation_details or {},
                }
            )

    is_final = next_to_answer.question_number >= interview.Number_of_Question
    try:
        result = interview_graph.invoke(
            {
                "role": interview.role,
                "difficulty": interview.difficulty,
                "question": next_to_answer.question,
                "answer": data.answer.strip(),
                "question_number": next_to_answer.question_number,
                "question_count": interview.Number_of_Question,
                "is_final": is_final,
                "history": previous_answers,
            }
        )
    except Exception as exc:
        logger.exception("Interview graph failed for interview %s", interview.id)
        raise HTTPException(
            status_code=503,
            detail="Interview AI could not process this answer. Please try again.",
        ) from exc

    answer = QuestionAnswer(
        id=str(uuid.uuid4()),
        question_id=next_to_answer.id,
        answer=data.answer.strip(),
        evaluation_score=result["evaluation_score"],
        evaluation_details=result["evaluation_details"],
    )
    db.add(answer)

    if is_final:
        report = result["report"]
        interview.status = "completed"
        interview.completed_at = datetime.now(timezone.utc)
        db.add(
            InterviewReport(
                id=str(uuid.uuid4()),
                interview_id=interview.id,
                overall_score=report["overall_score"],
                metrics=report.get("metrics", {}),
                summary=report.get("summary", ""),
                recommendations=report.get("recommendations", []),
            )
        )
        db.commit()
        return {
            "complete": True,
            "evaluation": answer.evaluation_details,
            "report": report,
        }

    following = InterviewQuestion(
        id=str(uuid.uuid4()),
        interview_id=interview.id,
        question_number=next_to_answer.question_number + 1,
        question=result["next_question"],
    )
    db.add(following)
    db.commit()
    return {
        "complete": False,
        "evaluation": answer.evaluation_details,
        "question": {
            "id": following.id,
            "question_number": following.question_number,
            "question": following.question,
        },
    }


def _owned_interview(interview_id: str, db: Session, user: User) -> Interview:
    interview = (
        db.query(Interview)
        .filter(Interview.id == interview_id, Interview.user_id == user.id)
        .first()
    )
    if interview is None:
        raise HTTPException(status_code=404, detail="Interview not found.")
    return interview


def _interview_detail(interview: Interview, db: Session) -> dict:
    questions = (
        db.query(InterviewQuestion)
        .filter(InterviewQuestion.interview_id == interview.id)
        .order_by(InterviewQuestion.question_number)
        .all()
    )
    report = db.query(InterviewReport).filter(InterviewReport.interview_id == interview.id).first()
    return {
        "id": interview.id,
        "role": interview.role,
        "difficulty": interview.difficulty,
        "status": interview.status,
        "started_at": interview.started_at,
        "completed_at": interview.completed_at,
        "Number_of_Question": interview.Number_of_Question,
        "questions": [
            {
                "id": question.id,
                "question_number": question.question_number,
                "question": question.question,
                "answer": question.answer.answer if question.answer else None,
                "evaluation": question.answer.evaluation_details if question.answer else None,
            }
            for question in questions
        ],
        "report": (
            {
                "overall_score": report.overall_score,
                "metrics": report.metrics,
                "summary": report.summary,
                "recommendations": report.recommendations,
            }
            if report
            else None
        ),
    }
