def detect_input_channel(state):
    return {**state, "input_type": "chat"}


def route_by_intent(state):
    text = state.get("text", "").lower()

    # Route to FAQ if the text looks like a query
    if any(
        keyword in text
        for keyword in [
            "how",
            "what",
            "when",
            "where",
            "why",
            "faq",
            "policy",
            "benefits",
            "leave",
            "rules",
        ]
    ):
        return {**state, "intent": "faq"}

    # Route to lead screening agent
    if any(
        keyword in text
        for keyword in [
            "apply",
            "job",
            "interview",
            "resume",
            "cv",
            "position",
            "hiring",
        ]
    ):
        return {**state, "intent": "lead"}

    return {**state, "intent": "fallback"}
