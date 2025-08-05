from chains.rag_chain import run_faq_chain


async def faq_agent_node(state):
    question = state["text"]
    answer = await run_faq_chain(question)

    return {**state, "response": answer}
