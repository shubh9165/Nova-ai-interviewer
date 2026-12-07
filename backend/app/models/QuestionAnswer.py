from typing import Any

from sqlalchemy import Float, ForeignKey, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..core.database import Base


class QuestionAnswer(Base):
    __tablename__ = "question_answers"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    question_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("interview_questions.id"), unique=True
    )
    answer: Mapped[str] = mapped_column(Text, nullable=False)
    evaluation_score: Mapped[float] = mapped_column(Float, nullable=False)
    evaluation_details: Mapped[dict[str, Any]] = mapped_column(
        JSON, nullable=False
    )
    question: Mapped["InterviewQuestion"] = relationship(back_populates="answer")
