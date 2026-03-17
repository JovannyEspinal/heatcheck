from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.sse import EventSourceResponse, ServerSentEvent
from backend.models import SimulationRequest
from backend.simulation import run_simulation

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_methods=["*"],
    allow_headers=["*"],
)

## Endpoints
@app.get("/health")
def health():
    return {
        "status": "ok"
    }

@app.post("/simulate", response_class=EventSourceResponse)
async def simulate(request: SimulationRequest):
    async for update in run_simulation(
        tweet=request.tweet,
        audience=request.audience,
        agent_count=request.agent_count,
        max_iterations=request.iterations,
        posting_styles=request.posting_styles,
        api_key=request.api_key,
    ):
        yield ServerSentEvent(data=update, event=update["type"])