import os
from contextlib import asynccontextmanager
from dataclasses import dataclass
from dotenv import load_dotenv
import logfire
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pydantic_ai import Agent, RunContext
from pydantic_ai.mcp import MCPServerStdio
from pydantic_ai.models.bedrock import BedrockConverseModel
from pydantic_ai.providers.bedrock import BedrockProvider
from pydantic_ai.messages import (
    ModelMessage,
    ModelRequest,
    ModelResponse,
    UserPromptPart,
    TextPart,
)
import uvicorn

load_dotenv() # Read .env into os.environ

# Init logfire
logfire.configure()
logfire.instrument_pydantic_ai()

# Read from environment
CANVAS_API_URL = os.getenv("CANVAS_API_URL", "https://canvas.instructure.com")
CANVAS_API_TOKEN = os.getenv("CANVAS_API_TOKEN", "")
CANVAS_MCP_COMMAND = os.getenv("CANVAS_MCP_COMMAND", "canvas-mcp-server")


# Launches canvas mcp as a child process 
canvas_mcp = MCPServerStdio(
    CANVAS_MCP_COMMAND,
    args=[],
    # Copy of env and varaibles canvas server needs to auth
    env={ 
        **os.environ,
        "CANVAS_API_TOKEN": CANVAS_API_TOKEN,
        "CANVAS_API_URL": CANVAS_API_URL,
    },
)


# Model
model = BedrockConverseModel(
    'us.anthropic.claude-haiku-4-5-20251001-v1:0',
    provider=BedrockProvider(region_name="us-east-1"),
)


# Per request data passed into the agent
@dataclass
class Deps:
    role: str 


# Scales down the tools being called
STUDENT_TOOLS = {
    # Personal
    "get_my_peer_reviews_todo",
    "get_my_course_grades",
    "get_my_submission_status",
    "get_my_todo_items",
    "get_my_upcoming_assignments",
 
    # Course management
    "list_courses",
    "get_course_details",
    "get_course_structure",
 
    # Content
    "list_pages",
    "get_page_content",
    "get_page_details",
    "list_modules",
    "list_announcements",
 
    # Discussions
    "list_discussion_topics",
    "get_discussion_topic_details",
    "list_discussion_entries",
    "get_discussion_entry_details",
}


# Kept empty, no educator access
EDUCATOR_TOOLS = {}


# Runs available tools for specific role
def allowed_tools(ctx: RunContext[Deps], tool_def) -> bool:
    allowed = EDUCATOR_TOOLS if ctx.deps.role == "educator" else STUDENT_TOOLS
    return tool_def.name in allowed


# Agent, runs the entire tool-use loop
agent = Agent(
    model,
    toolsets=[canvas_mcp.filtered(allowed_tools)],
    deps_type=Deps,
    instructions=(
        "You are a Canvas LMS assistant. Use the available Canvas tools to answer questions about courses, assignments, grades, and announcements."
    ),
)


@agent.instructions
def role_hint(ctx: RunContext[Deps]) -> str:
    if ctx.deps.role == "educator":
        return (
            "The user is an educator. Help with managing courses, reviewing submissions, enrollment counts, and drafting announcements."
        )
    return (
        "The user is a student. Help with their own grades, upcoming assignments, quizzes, and course announcements."
    )


# HTTP layer 
class HistoryItem(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str    # new user msg
    role: str = "student"   # user role
    history: list[HistoryItem] = []     # msg history, resent each request


def to_message_history(items: list[HistoryItem]) -> list[ModelMessage]:
    """Convert the frontend's {role, content} list into Pydantic AI messages."""
    items = items[-10:]     # cap to last 10 turns
    msgs: list[ModelMessage] = []
    started = False
    for m in items:
        if not started and m.role != "user":
            continue # Skips assistant welcome message
        started = True
        if m.role == "user":
            msgs.append(ModelRequest(parts=[UserPromptPart(content=m.content)]))
        else:
            msgs.append(ModelResponse(parts=[TextPart(content=m.content)]))
    return msgs


# Opens mcp subprocess and holds it open fo rthe whole server lifetime
@asynccontextmanager
async def lifespan(app: FastAPI):
    async with agent:
        yield


app = FastAPI(lifespan=lifespan)
logfire.instrument_fastapi(app)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# Validate -> run agent -> return {response}
@app.post("/chat")
async def chat(req: ChatRequest):
    try:
        result = await agent.run(
            req.message,
            message_history=to_message_history(req.history),
            deps=Deps(role=req.role),
        )
        return {"response": result.output}
    except Exception as e:
        return {"response": f"Backend error: {e}"}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=3000)
