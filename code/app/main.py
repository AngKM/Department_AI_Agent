import sys
import os
from fastapi import FastAPI
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from dotenv import load_dotenv

# Automatically look up the hierarchy for a .env file and load it
load_dotenv()

# Insert the agent repo root to sys path so its internal absolute imports work
agent_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "agent"))
if agent_path not in sys.path:
    sys.path.insert(0, agent_path)

# Change working directory so relative paths in the submodule (e.g., ./files/rai_curriculum) resolve correctly!
os.chdir(agent_path)

# CRITICAL FIX: To prevent Python from using the outer "code" package or the standard library's
# "code" module, we must delete it from the cache before importing the pipeline's submodule.
if 'code' in sys.modules:
    del sys.modules['code']

try:
    from code.pipeline import Pipeline
    agent = Pipeline()
except Exception as e:
    print(f"Failed to load pipeline: {e}")
    agent = None

app = FastAPI()

app.mount("/static", StaticFiles(directory=os.path.join(os.path.dirname(__file__), "static")), name="static")
app.mount("/images", StaticFiles(directory=os.path.join(os.path.dirname(__file__), "images")), name="images")

class ChatRequest(BaseModel):
    query: str

@app.get("/", response_class=HTMLResponse)
async def read_index():
    with open(os.path.join(os.path.dirname(__file__), "static", "index.html"), "r", encoding="utf-8") as file:
        return HTMLResponse(content=file.read())

@app.post("/api/chat")
async def chat(request: ChatRequest):
    if not agent:
        return {"response": "Error: Pipeline not initialized. Check server logs."}
    try:
        response = agent.ask(request.query)
        return {"response": response}
    except Exception as e:
        return {"response": f"An error occurred: {str(e)}"}
