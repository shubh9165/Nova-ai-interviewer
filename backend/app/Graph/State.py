from typing import Any, TypedDict


class State(TypedDict, total=False):
    role: str
    difficulty: str
    question: str
    answer: str
    question_number: int
    question_count: int
    is_final: bool
    history: list[dict[str, Any]]
    evaluation_score: float
    evaluation_details: dict[str, Any]
    next_question: str | None
    report: dict[str, Any]
