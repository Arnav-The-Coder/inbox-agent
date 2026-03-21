import os
import json
from langchain_groq import ChatGroq
from langchain_core.messages import SystemMessage, HumanMessage
from langgraph.graph import StateGraph, END, START
from dotenv import load_dotenv
from typing import TypedDict, List, Dict, Any
from cloud import create_draft, append_summary_to_doc

load_dotenv()

llm = ChatGroq(model="llama-3.1-8b-instant")

class AgentState(TypedDict):
    emails: List[Dict]
    email: Dict
    gmail_service: Any
    docs_service: Any
    doc_id: str
    decision: str
    summary: Dict
    draft: Dict

def classify_node(state: AgentState) -> Dict:
    email = state["email"]

    messages = [
        SystemMessage(content="""
        You are an intelligent email assistant managing the inbox of a busy professional.
        Your job is to classify each email into exactly one of four categories:

        - draft: The sender ONLY needs a reply and there is nothing important to remember.
        Example: a friend asking if you want to grab lunch, a quick yes/no question.

        - summarize: The email contains important information but no reply is expected or needed.
        Example: a newsletter with useful content, a bank statement, a receipt for a large purchase.

        - both: The sender expects a reply AND the email contains information worth remembering.
        This should be your DEFAULT for any work or school related email.
        Example: a boss reminding you to complete a project, a meeting invitation, a job offer,
        a client following up, a professor sending assignment details, any deadline or task reminder.
        When in doubt between draft and both, always choose both.

        - ignore: The email is low value and needs no action whatsoever.
        Example: promotions, newsletters, marketing emails, automated notifications,
        shipping updates, social media alerts, discount codes.

        Return exactly one word: draft, summarize, both, or ignore.
        Do not explain your reasoning. Do not add punctuation.
        """),
        HumanMessage(content=f"Sender: {email["sender"]}\nSubject: {email["subject"]}\nBody: {email["body"]}")
    ]

    response = llm.invoke(messages)
    decision = response.content.strip().lower()

    return {"decision": decision}

def draft_node(state: AgentState) -> Dict:
    email = state["email"]

    messages = [
        SystemMessage(content="""
        You are an intelligent email assistant managing the inbox of a busy professional.
        Your job is to write a draft reply to the email provided.
        You must respond in this exact JSON format with no other text:
        {
            "subject": "Re: original subject here",
            "body": "your drafted email body here"
        }
        """),
        HumanMessage(content=f"Sender: {email["sender"]}\nSubject: {email["subject"]}\nBody: {email["body"]}")
    ]

    response = llm.invoke(messages)
    
    content = response.content.strip()
    if content.startswith("```"):
        content = content.split("```")[1]
        if content.startswith("json"):
            content = content[4:]
    content = content.strip()

    try:
        draft = json.loads(content)
    except json.JSONDecodeError:
        draft = {"subject": "Re: " + email["subject"], "body": response.content}

    create_draft(state["gmail_service"], email["sender"], draft["subject"], draft["body"])

    return {"draft": draft}

def summarize_node(state: AgentState) -> Dict:
    email = state["email"]

    messages = [
        SystemMessage(content="""
        You are an intelligent email assistant managing the inbox of a busy professional.
        Your job is to summarize the email provided.
        You must respond in this exact JSON format with no other text:
        {
            "topic": "the topic of the email provided in a few words",
            "sender": "the person who had sent the email provided",
            "summary": "the summary of the email provided in concise sentences"              
        }              
        """),
        HumanMessage(content=f"Sender: {email["sender"]}\nSubject: {email["subject"]}\nBody: {email["body"]}")
    ]

    response = llm.invoke(messages)

    content = response.content.strip()
    if content.startswith("```"):
        content = content.split("```")[1]
        if content.startswith("json"):
            content = content[4:]
    content = content.strip()

    try:
        summary = json.loads(content)
    except json.JSONDecodeError:
        summary = {"topic": "Re: " + email["subject"], "sender": email["sender"], "summary": response.content}

    append_summary_to_doc(service=state["docs_service"], id=state["doc_id"], summary=summary)

    return {"summary": summary}

def ignore_node(state: AgentState) -> Dict:
    body = {"removeLabelIds": ["UNREAD"]}
    
    message = state["gmail_service"].users().messages().modify(
        userId="me",
        id=state["email"]["id"],
        body=body
    ).execute()
    
    return {}

def route_decision(state: AgentState) -> str:
    return state["decision"]

def route_after_draft(state: AgentState) -> str:
    if state["decision"] == "both":
        return "summarize"
    return END

graph = StateGraph(AgentState)

graph.add_node("classify", classify_node)
graph.add_node("draft", draft_node)
graph.add_node("summarize", summarize_node)
graph.add_node("ignore", ignore_node)

graph.add_edge(START, "classify")

graph.add_conditional_edges(
    "classify",
    route_decision,
    {
        "draft": "draft",
        "summarize": "summarize",
        "ignore": "ignore",
        "both": "draft"
    }
)

graph.add_conditional_edges(
    "draft",
    route_after_draft,
    {
        "summarize": "summarize",
        END: END
    }
)

graph.add_edge("summarize", END)
graph.add_edge("ignore", END)

agent = graph.compile()