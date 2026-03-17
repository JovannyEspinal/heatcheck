import json
from openai import AsyncOpenAI

PERSONA_TOOL = {
    "type": "function",
    "function": {
        "name": "create_personas",
        "description": "Create a list of social media personas",
        "parameters": {
            "type": "object",
            "properties": {
                "personas": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "name": {"type": "string"},
                            "username": {"type": "string"},
                            "bio": {"type": "string"},
                            "interests": {"type": "array", "items": {"type": "string"}},
                            "posting_style": {"type": "string"}
                        },
                        "required": ["name", "username", "bio", "interests", "posting_style"]
                    }
                }
            },
            "required": ["personas"]
        }
    }
}

ALL_STYLES = ["lurker", "active", "curator", "debater", "reply_guy"]

def build_persona_prompt(audience: str, count: int, posting_styles: list[str]) -> str:
    styles = ALL_STYLES if posting_styles == ["Mixed"] else posting_styles
    return f"""
        You are generating synthetic social media personas for a tweet simulation.
        Audience: {audience}
        Posting styles to mix: {', '.join(styles)}
        Count: {count}

        Think through this step by step:
        1. What kinds of people make up this audience? Consider age, profession, online behavior, values.
        2. What would make each persona feel distinct — not just a variation of the same archetype?
        3. How does their posting style shape how they engage with content?

        Here is an example of a well-constructed persona:
        {{
            "name": "Marcus Webb",
            "username": "mwebb_builds",
            "bio": "Senior SWE @ fintech startup. Obsessed with developer tools. Tweets about infra, occasionally about coffee.",
            "interests": ["developer tools", "system design", "fintech", "coffee"],
            "posting_style": "Lurker — reads everything, rarely posts, but when he does it gets traction"
        }}

        Now generate {count} personas that feel like real, distinct people from this audience.
        Constraints:
        - Every username must be unique
        - Interests must be specific (e.g. "zero-knowledge proofs" not "crypto")
        - Bios should read like real Twitter bios — short, punchy, a little personality
        - Posting style must be one of: {', '.join(styles)}
        - Do not repeat archetypes — if you've written a "cynical senior engineer" once, don't write another
    """

async def generate_personas(audience: str, count: int, posting_styles: list[str], api_key: str) -> list[dict]:
    client = AsyncOpenAI(api_key=api_key)

    prompt = build_persona_prompt(audience, count=count, posting_styles=posting_styles)

    response = await client.chat.completions.create(
        model="gpt-4o",
        messages=[{
            "role": "user",
            "content": prompt
        }],
        tools=[PERSONA_TOOL],
        tool_choice={
            "type": "function",
            "function": {
                "name": "create_personas"
            }
        }
    )

    tool_call = response.choices[0].message.tool_calls[0]
    data = json.loads(tool_call.function.arguments)
    return data["personas"]