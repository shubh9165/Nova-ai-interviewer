import json
import re
from typing import Any

from ..LLM.GroqLLM import get_llm
from .State import State


def final_report_node(state: State) -> dict[str, Any]:
    records = state.get("history", []) + [
        {
            "question": state["question"],
            "answer": state["answer"],
            "evaluation": state["evaluation_details"],
        }
    ]
    prompt = f"""
        Create a practical interview report from these evaluated answers:
        {json.dumps(records, ensure_ascii=False)}

        Return only JSON with:
        overall_score (number 0 to 10),
        metrics (object with technical_skill, communication, problem_solving, confidence scores 0 to 10),
        summary (string),
        recommendations (array of actionable improvement strings),
        strengths (array of strings),
        weaknesses (array of strings).
        """
    response = get_llm().invoke(prompt)
    content = response.content if isinstance(response.content, str) else str(response.content)
    cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", content.strip(), flags=re.IGNORECASE)
    try:
        report = json.loads(cleaned)
        report["overall_score"] = max(0.0, min(10.0, float(report["overall_score"])))
        return {"report": report}
    except (ValueError, TypeError, KeyError, json.JSONDecodeError):
        scores = [float(item["evaluation"].get("score", 0)) for item in records]
        average = round(sum(scores) / len(scores), 1) if scores else 0.0
        feedback = [item["evaluation"].get("feedback", "") for item in records]
        return {
            "report": {
                "overall_score": average,
                "metrics": {"technical_skill": average, "communication": average},
                "summary": "Your interview is complete. Review the feedback for each answer to guide your preparation.",
                "recommendations": [item for item in feedback if item][:5],
                "strengths": [],
                "weaknesses": [],
            }
        }
