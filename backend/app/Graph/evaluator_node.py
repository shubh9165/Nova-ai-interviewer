import json
import re
import os
from ..LLM.GroqLLM import get_llm
from .State import State


def evaluator_node(state: State) -> dict:
    prompt = f"""
        You are an experienced, fair interviewer. Evaluate the candidate's answer.
        Return only a JSON object with:
        score (number from 0 to 10), strengths (array of strings),
        weaknesses (array of strings), feedback (string).

        Role: {state['role']}
        Difficulty: {state['difficulty']}
        Question: {state['question']}
        Answer: {state['answer']}
        """
    response = get_llm().invoke(prompt)
    content = response.content if isinstance(response.content, str) else str(response.content)
    cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", content.strip(), flags=re.IGNORECASE)
    try:
        details = json.loads(cleaned)
        score = max(0.0, min(10.0, float(details["score"])))
        details["score"] = score
    except (ValueError, TypeError, KeyError, json.JSONDecodeError):
        score_match = re.search(r"\b(?:score\s*[:=]?\s*)?(\d+(?:\.\d+)?)\s*/?\s*10\b", content, re.I)
        score = max(0.0, min(10.0, float(score_match.group(1)))) if score_match else 5.0
        details = {
            "score": score,
            "strengths": [],
            "weaknesses": [],
            "feedback": content.strip(),
        }
    return {"evaluation_score": score, "evaluation_details": details}
