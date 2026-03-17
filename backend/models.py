from pydantic import BaseModel

class SimulationRequest(BaseModel):
    tweet: str
    audience: str
    agent_count: int
    iterations: int
    posting_styles: list[str]
    api_key: str
