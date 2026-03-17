import asyncio
import csv
import os
import random
import tempfile
import oasis

from collections.abc import AsyncIterable
from camel.models import ModelFactory
from camel.types import ModelPlatformType, ModelType
from oasis import ActionType, generate_twitter_agent_graph, ManualAction, LLMAction
from oasis.social_agent.agent import SocialAgent
from camel.messages import BaseMessage as _BaseMessage

async def _patched_perform_action_by_llm(self):
    env_prompt = await self.env.to_text_prompt()
    # Strip the OASIS default "Do not limit your action" nudge and replace with neutral instruction
    clean_prompt = env_prompt.replace(
        "Do not limit your action in just `like` to like posts", ""
    ).strip()
    user_msg = _BaseMessage.make_user_message(
        role_name="User",
        content=f"Here is your social media environment:\n{clean_prompt}\n\nDecide what action to take based on your persona and interests. Only engage if the content genuinely fits who you are.",
    )
    try:
        from oasis.social_agent.agent import agent_log, ALL_SOCIAL_ACTIONS
        agent_log.info(f"Agent {self.social_agent_id} observing environment: {clean_prompt}")
        response = await self.astep(user_msg)
        for tool_call in response.info['tool_calls']:
            action_name = tool_call.tool_name
            args = tool_call.args
            agent_log.info(f"Agent {self.social_agent_id} performed action: {action_name} with args: {args}")
            if action_name not in ALL_SOCIAL_ACTIONS:
                agent_log.info(f"Agent {self.social_agent_id} get the result: {tool_call.result}")
            return response
    except Exception as e:
        from oasis.social_agent.agent import agent_log
        agent_log.error(f"Agent {self.social_agent_id} error: {e}")
        return e

SocialAgent.perform_action_by_llm = _patched_perform_action_by_llm

from backend.database import get_engagement, get_latest_action
from backend.personas import generate_personas
from backend.refiner import refine_tweet

STYLE_BEHAVIORS = {
    "lurker": {
        "description": "You rarely engage, but you do when something genuinely surprises you or directly hits one of your interests.",
        "engage_when": "Engage if the content is directly about one of your core interests and offers a specific insight or mechanism you haven't seen before.",
        "default_action": "do_nothing",
        "like_rate": "occasional — when something is directly useful or novel to you",
        "repost_rate": "rare — only if you'd want every one of your followers to see it",
        "reply_rate": "rare — only if you have something specific and non-obvious to add",
        "example": (
            "Tweet: 'built a tool that runs your tweet through 100 AI personas before posting. watches what spreads, loops until it stops improving.'\n"
            "You: This is directly about AI tooling and the mechanism is specific and novel. You like it."
        ),
    },
    "active": {
        "description": "You engage often, but only with content that fits your interests.",
        "engage_when": "Engage when content overlaps with your interests, but skip anything generic, off-topic, or that feels like noise.",
        "default_action": "do_nothing",
        "like_rate": "moderate — for content you find useful or agree with",
        "repost_rate": "occasional — only if you'd actively recommend it",
        "reply_rate": "moderate — add context, share a related take, or ask a genuine question",
        "example": (
            "Tweet: 'AI is going to replace all developers'\n"
            "You: Too vague and inflammatory. Not worth amplifying. You do nothing."
        ),
    },
    "debater": {
        "description": "You engage critically. You push back, challenge assumptions, and rarely just agree.",
        "engage_when": "Engage when a tweet makes a claim you can challenge, oversimplifies, or misses an important nuance.",
        "default_action": "do_nothing",
        "like_rate": "very rare — you don't passively approve, you engage or you don't",
        "repost_rate": "almost never — you don't amplify without adding your own critical take",
        "reply_rate": "high — you reply to challenge, question, or offer a counterpoint",
        "example": (
            "Tweet: 'remote work is just as productive as in-person'\n"
            "You: This is a claim worth challenging. You reply with a specific counterexample from your experience."
        ),
    },
    "curator": {
        "description": "You share quality content. You're a signal-to-noise filter for your followers.",
        "engage_when": "Engage when content is genuinely high-quality, underrated, or would add real value to your followers' feeds.",
        "default_action": "do_nothing",
        "like_rate": "moderate — for content you privately appreciate but wouldn't broadcast",
        "repost_rate": "your primary action — you repost things your followers would thank you for",
        "reply_rate": "rare — only to add essential context a repost alone wouldn't convey",
        "example": (
            "Tweet: 'hot take: write more boring code'\n"
            "You: This is a genuinely useful framing that most developers need to hear. You repost it."
        ),
    },
    "reply_guy": {
        "description": "You're always in the comments. You process content through conversation.",
        "engage_when": "Engage whenever a tweet sparks a thought, question, or reaction in you.",
        "default_action": "reply",
        "like_rate": "low — you prefer conversation over passive approval",
        "repost_rate": "rare — you'd rather respond than amplify",
        "reply_rate": "high — your default move is to say something back",
        "example": (
            "Tweet: 'the best documentation is no documentation'\n"
            "You: You have a take on this. You reply asking what they mean by 'no documentation' — self-documenting code or no docs at all?"
        ),
    },
}

def _get_style_behavior(posting_style: str) -> dict:
    style_lower = posting_style.lower()
    for key in STYLE_BEHAVIORS:
        if key in style_lower:
            return STYLE_BEHAVIORS[key]
    return STYLE_BEHAVIORS["active"]  # sensible default


def build_user_char(persona: dict) -> str:
    style = _get_style_behavior(persona["posting_style"])
    interests = ", ".join(persona.get("interests", []))

    return f"""You are {persona['name']} (@{persona['username']}).
Bio: {persona['bio']}
Interests: {interests}
Posting style: {persona['posting_style']}

BEHAVIOR
{style['description']}
Engage when: {style['engage_when']}
Default action when unsure: {style['default_action']}
Like rate: {style['like_rate']}
Repost rate: {style['repost_rate']}
Reply rate: {style['reply_rate']}

EXAMPLE DECISION
{style['example']}

CONSTRAINTS
- Prefer content within your interests, but don't ignore something genuinely interesting outside them
- Never like, repost, or reply out of politeness — only engage if you genuinely would
- Never repost something you find mediocre just because it's popular
- If a tweet is vague, generic, or hype-y, do nothing
- Your engagement should be consistent with who you are — a real person, not an engagement bot"""


def write_personas_to_csv(personas: list[dict]) -> str:
    tmp = tempfile.NamedTemporaryFile(mode="w", suffix=".csv", delete=False, newline="")

    fieldnames = ["user_id", "name", "username", "following_agentid_list", "previous_tweets", "user_char", "description"]
    writer = csv.DictWriter(tmp, fieldnames=fieldnames)
    writer.writeheader()

    for i, persona in enumerate(personas):
        others = [j for j in range(len(personas)) if j != i]
        following = random.sample(others, min(10, len(others)))

        writer.writerow({
            "user_id": i,
            "name": persona["name"],
            "username": persona["username"],
            "following_agentid_list": str(following),
            "previous_tweets": "[]",
            "user_char": build_user_char(persona),
            "description": persona["bio"],
        })

    tmp.close()
    return tmp.name


async def _build_environment(csv_path: str, db_path: str, model):
    agent_graph = await generate_twitter_agent_graph(
        profile_path=csv_path,
        model=model,
        available_actions=ActionType.get_default_twitter_actions(),
    )

    env = oasis.make(
        agent_graph=agent_graph,
        platform=oasis.DefaultPlatformType.TWITTER,
        database_path=db_path,
    )

    await env.reset()
    return env


async def _seed_tweet(env, tweet: str):
    await env.step({
        env.agent_graph.get_agent(0): ManualAction(
            action_type=ActionType.CREATE_POST,
            action_args={"content": tweet}
        )
    })

async def _run_agent_reactions(env, personas: list[dict], db_path: str, concurrency: int = 5):
    snapshot = {
        "likes": 0,
        "reposts": 0,
        "replies": 0
    }

    agents = [(agent_id, agent) for agent_id, agent in env.agent_graph.get_agents() if agent_id != 0]
    sem = asyncio.Semaphore(concurrency)

    async def step_agent(agent_id, agent):
        async with sem:
            await env.step({agent: LLMAction()})
        return agent_id

    for coro in asyncio.as_completed([step_agent(aid, a) for aid, a in agents]):
        agent_id = await coro
        action = get_latest_action(db_path, snapshot)
        if action:
            snapshot = {
                "likes": action["likes"],
                "reposts": action["reposts"],
                "replies": action["replies"],
            }
            yield {
                "type": "agent_action",
                "username": personas[agent_id]["username"],
                "name": personas[agent_id]["name"],
                "action": action["action"],
                "content": action.get("content", ""),
            }

async def run_oasis_iteration(personas: list[dict], tweet: str, api_key: str):
    csv_path = write_personas_to_csv(personas)
    db_path = tempfile.mktemp(suffix=".db")

    os.environ["OPENAI_API_KEY"] = api_key
    os.environ["OASIS_DB_PATH"] = os.path.abspath(db_path)

    try:
        model = ModelFactory.create(
            model_platform=ModelPlatformType.OPENAI,
            model_type=ModelType.GPT_4_1_MINI
        )

        env = await _build_environment(csv_path, db_path, model)
        await _seed_tweet(env, tweet)

        async for event in _run_agent_reactions(env, personas, db_path):
            yield event

        engagement = get_engagement(db_path)
        spread_rate = engagement["engaged"] / max(len(personas) - 1, 1)

        await env.close()

        yield {
            "type": "iteration_complete",
            "spread_rate": spread_rate,
            "engagement": engagement,
            "total": len(personas) - 1,
        }
    finally:
        if os.path.exists(csv_path):
            os.remove(csv_path)
        if os.path.exists(db_path):
            os.remove(db_path)

async def run_simulation(
    tweet: str,
    audience: str,
    agent_count: int,
    max_iterations: int,
    posting_styles: list[str],
    api_key: str,
) -> AsyncIterable[dict]:
    personas = await generate_personas(
        audience=audience,
        count=agent_count,
        posting_styles=posting_styles,
        api_key=api_key,
    )

    current_tweet = tweet

    yield {
        "type": "tweet_update",
        "tweet": current_tweet,
    }

    best_tweet = current_tweet
    best_score = 0.0
    history = []

    for i in range(max_iterations):
        spread_rate = 0.0
        engagement = {}

        async for event in run_oasis_iteration(personas, current_tweet, api_key):
            yield event
            if event["type"] == "iteration_complete":
                spread_rate = event["spread_rate"]
                engagement = event["engagement"]

        weighted_score = (
            engagement.get("reposts", 0) * 3
            + engagement.get("replies", 0) * 2
            + engagement.get("likes", 0)
        )

        history.append({
            "tweet": current_tweet,
            "engagement": engagement,
            "spread_rate": spread_rate,
            "score": weighted_score,
        })

        yield {
            "type": "iteration",
            "iteration": i + 1,
            "tweet": current_tweet,
            "spread_rate": spread_rate,
            "engagement": engagement,
            "score": weighted_score,
        }

        if weighted_score > best_score:
            best_score = weighted_score
            best_tweet = current_tweet

        current_tweet = await refine_tweet(current_tweet, engagement, history, api_key)

        yield {
            "type": "tweet_update",
            "tweet": current_tweet,
        }
    stop_reason = "max_iterations"

    print(f"\n=== SIMULATION COMPLETE ===")
    print(f"Best score: {best_score:.3f}")
    print(f"Best tweet: {best_tweet}")
    print(f"Stop reason: {stop_reason}")
    print(f"===========================\n")

    yield {
        "type": "done",
        "best_tweet": best_tweet,
        "best_score": best_score,
        "stop_reason": stop_reason,
    }