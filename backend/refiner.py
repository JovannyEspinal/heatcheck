import asyncio
from openai import AsyncOpenAI, RateLimitError


async def _call(client: AsyncOpenAI, messages: list, max_tokens: int = 1200) -> str:
    for attempt in range(5):
        try:
            response = await client.chat.completions.create(
                model="gpt-4.1",
                messages=messages,
                max_tokens=max_tokens,
            )
            return response.choices[0].message.content.strip()
        except RateLimitError:
            if attempt == 4:
                raise
            await asyncio.sleep(2 ** attempt)


async def refine_tweet(
    tweet: str,
    engagement: dict,
    history: list[dict],
    api_key: str,
) -> str:
    """Directly refine the tweet based on the full engagement history."""
    client = AsyncOpenAI(api_key=api_key)

    history_text = ""
    for i, entry in enumerate(history):
        e = entry["engagement"]
        history_text += f"""
Iteration {i + 1}:
  Tweet: {entry['tweet']}
  Likes: {e['likes']} | Reposts: {e['reposts']} | Replies: {e['replies']} | Score: {entry['score']}
"""

    likes = engagement["likes"]
    reposts = engagement["reposts"]
    replies = engagement["replies"]
    score = reposts * 3 + replies * 2 + likes

    raw = await _call(client, [
        {
            "role": "system",
            "content": """You refine tweets based on engagement feedback. The tweet is the artifact — edit it directly.

Your job is to make targeted changes that improve engagement. Do not rewrite from scratch unless the tweet scored 0. Understand what's working and preserve it.

Scoring signal (in order of importance):
1. Reposts — someone put their name on it. Highest signal of real reach.
2. Replies — the content compelled a response.
3. Likes — passive approval. Weakest signal.
4. Score of 0 — the tweet was completely ignored. Requires significant change, not a small edit.

Chain of thought — reason through these before editing:
Step 1 — What's working? Which specific phrases, details, or structure are likely driving engagement? What should be preserved at all costs?
Step 2 — What's not working? What might be holding it back — is it the opening, the framing, the length, something vague or hype-y?
Step 3 — Look across the full history. What patterns are emerging? What angles have already been tried? What hasn't been explored?
Step 4 — Identify the smallest change that could move the needle. Name the specific thing you're changing and why.
Step 5 — Write the revised tweet.

Hard constraints:
- Preserve specific names, tools, numbers, and mechanisms — OASIS, Karpathy, agent counts, etc. are anchors, not decoration
- Write as the person who built this, not a user, observer, or content creator
- No filler openers: "Imagine", "Ever wonder", "What if", "I created", "I built", "I made", "Diving into"
- No hype words: game-changing, revolutionary, exciting, incredible, eye-opening, fascinating, etc.
- No CTAs: "try it", "check it out", "can't wait", "let me know", "link in bio"
- No vague closers: "building my personal brand", "real conversations", "drive engagement", "hit home"
- No character limit — write as long as the idea needs
- Output: <reasoning> tags wrapping your chain of thought, then the revised tweet on its own. Nothing else."""
        },
        {
            "role": "user",
            "content": f"""Full iteration history:
{history_text}
Current tweet:
{tweet}

Latest engagement:
- Likes: {likes}
- Reposts: {reposts}
- Replies: {replies}
- Score: {score}

Reason about what to change, then write the revised tweet."""
        }
    ])

    if "</reasoning>" in raw:
        return raw.split("</reasoning>")[-1].strip()
    return raw
