import sqlite3

def get_engagement(db_path: str) -> dict:
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    cursor.execute("SELECT COUNT(*) FROM 'like' WHERE post_id = 1")
    likes = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM post WHERE original_post_id = 1")
    reposts = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM comment WHERE post_id = 1")
    replies = cursor.fetchone()[0]

    cursor.execute("""
        SELECT COUNT(DISTINCT user_id) FROM (
            SELECT user_id FROM 'like' WHERE post_id = 1
            UNION
            SELECT user_id FROM post WHERE original_post_id = 1
            UNION
            SELECT user_id FROM comment WHERE post_id = 1
        )
    """)
    engaged = cursor.fetchone()[0]

    conn.close()

    return {
        "likes": likes,
        "reposts": reposts,
        "replies": replies,
        "engaged": engaged
    }

def get_latest_action(db_path: str, prev_snapshot: dict) -> dict | None:
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    cursor.execute("SELECT COUNT(*) FROM 'like' WHERE post_id = 1")
    likes = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM post WHERE original_post_id = 1")
    reposts = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM comment WHERE post_id = 1")
    replies = cursor.fetchone()[0]

    # Grab the latest reply text if a new reply came in
    cursor.execute(
        "SELECT user_id, content FROM comment WHERE post_id = 1 ORDER BY created_at DESC LIMIT 1"
    )
    latest_reply = cursor.fetchone()

    conn.close()

    if likes > prev_snapshot["likes"]:
        return {"action": "like", "likes": likes, "reposts": reposts, "replies": replies}
    if reposts > prev_snapshot["reposts"]:
        return {"action": "repost", "likes": likes, "reposts": reposts, "replies": replies}
    if replies > prev_snapshot["replies"]:
        return {
            "action": "reply",
            "content": latest_reply[1] if latest_reply else "",
            "likes": likes,
            "reposts": reposts,
            "replies": replies,
        }

    return None
