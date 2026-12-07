from typing import Optional

from sqlalchemy import ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..core.database import Base


class InterviewQuestion(Base):
    __tablename__ = "interview_questions"

    __table_args__ = (
        UniqueConstraint("interview_id", "question_number"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    interview_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("interviews.id"), index=True
    )
    question_number: Mapped[int] = mapped_column(Integer, nullable=False)
    question: Mapped[str] = mapped_column(Text, nullable=False)
    interview: Mapped["Interview"] = relationship(back_populates="questions")
    answer: Mapped[Optional["QuestionAnswer"]] = relationship(
        back_populates="question",
        uselist=False,
        cascade="all, delete-orphan",
    )
