from langgraph.graph import END, START, StateGraph

from .State import State
from .evaluator_node import evaluator_node
from .question_generation_node import question_generator_node
from .report_generation_node import final_report_node


def _after_evaluation(state: State) -> str:
    return "Report" if state.get("is_final") else "Next_question"


def create_graph():
    graph = StateGraph(State)
    graph.add_node("Evaluator", evaluator_node)
    graph.add_node("Next_question", question_generator_node)
    graph.add_node("Report", final_report_node)
    graph.add_edge(START, "Evaluator")
    graph.add_conditional_edges(
        "Evaluator",
        _after_evaluation,
        {"Next_question": "Next_question", "Report": "Report"},
    )
    graph.add_edge("Next_question", END)
    graph.add_edge("Report", END)
    return graph.compile()


interview_graph = create_graph()
