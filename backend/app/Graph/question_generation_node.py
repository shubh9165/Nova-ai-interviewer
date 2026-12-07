from ..LLM.GroqLLM import get_llm
from .State import State


def question_generator_node(state: State) -> dict:
    prompt = f"""
        You are an experienced interviewer. Ask one concise interview question.
        Role: {state['role']}
        Difficulty: {state['difficulty']}
        This is question {state['question_number'] + 1} of {state['question_count']}.
        Previous question: {state['question']}
        Candidate's last answer: {state['answer']}
        Return only the question, without a number or commentary.
        """
    response = get_llm().invoke(prompt)
    content = response.content if isinstance(response.content, str) else str(response.content)
    question = content.strip().strip('"')
    if not question:
        raise ValueError("The question generator returned an empty question.")
    return {"next_question": question}
