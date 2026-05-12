import requests
import datetime
import os
import random

# Configuration
BACKEND_BASE = os.getenv("BACKEND_BASE", "http://backend:8080/api")
ACTIVE_USERS_URL = os.getenv("ACTIVE_USERS_URL", BACKEND_BASE + "/users/active")
ALL_USERS_URL = os.getenv("ALL_USERS_URL", BACKEND_BASE + "/users")
DEFAULT_USER_ID = os.getenv("USER_ID")


def seeded_random(user_id, date_value):
    seed = f"{user_id}-{date_value.isoformat()}"
    return random.Random(seed)

def get_active_user_ids():
    try:
        resp = requests.get(ACTIVE_USERS_URL, timeout=2)
        if resp.status_code == 200:
            users = resp.json()
            return [u['id'] for u in users]
    except Exception as e:
        print("Error fetching active users:", e)
    if DEFAULT_USER_ID:
        return [int(DEFAULT_USER_ID)]
    return []


def get_all_user_ids():
    try:
        resp = requests.get(ALL_USERS_URL, timeout=2)
        if resp.status_code == 200:
            users = resp.json()
            return [u['id'] for u in users]
    except Exception as e:
        print("Error fetching all users:", e)
    return []

def exists_sleep_for_date(user_id, date_str):
    try:
        url = f"{BACKEND_BASE}/sleep/user/{user_id}/date/{date_str}"
        resp = requests.get(url, timeout=2)
        return resp.status_code == 200
    except Exception:
        return False

def create_sleep_entry(user_id, date, fell_asleep, woke_up, duration_minutes, light_minutes, deep_minutes, rem_minutes, awake_minutes, sleep_score):
    payload = {
        "user_id": user_id,
        "sleep_date": date,
        "fell_asleep_at": fell_asleep,
        "woke_up_at": woke_up,
        "duration_minutes": duration_minutes,
        "light_minutes": light_minutes,
        "deep_minutes": deep_minutes,
        "rem_minutes": rem_minutes,
        "awake_minutes": awake_minutes,
        "sleep_score": sleep_score
    }
    try:
        resp = requests.post(f"{BACKEND_BASE}/sleep", json=payload, timeout=3)
        if resp.status_code == 200:
            print(f"Created sleep for user {user_id} on {date}")
            return True
        else:
            print(f"Failed to create sleep for {user_id}: {resp.status_code} {resp.text}")
    except Exception as e:
        print("Error creating sleep entry:", e)
    return False

def main():
    # Generate a small stable sleep history for each active user if missing.
    users = get_all_user_ids()
    if not users:
        users = get_active_user_ids()
    if not users:
        print("No users found to generate sleep for.")
        return

    for uid in users:
        for days_ago in range(6, -1, -1):
            sleep_date = datetime.date.today() - datetime.timedelta(days=days_ago)
            sleep_date_str = sleep_date.isoformat()

            if exists_sleep_for_date(uid, sleep_date_str):
                print(f"Sleep already exists for user {uid} on {sleep_date_str}")
                continue

            rng = seeded_random(uid, sleep_date)
            fell_date = sleep_date - datetime.timedelta(days=1)

            fell_hour = 22 + rng.randint(0, 1)
            fell_minute = rng.randint(0, 59)
            fell_dt = datetime.datetime.combine(fell_date, datetime.time(fell_hour % 24, fell_minute, 0))

            wake_hour = 6 + rng.randint(0, 1)
            wake_minute = rng.randint(0, 59)
            woke_dt = datetime.datetime.combine(sleep_date, datetime.time(wake_hour, wake_minute, 0))

            duration = int((woke_dt - fell_dt).total_seconds() / 60)
            fell = fell_dt.isoformat() + 'Z'
            woke = woke_dt.isoformat() + 'Z'

            light = int(duration * rng.uniform(0.45, 0.6))
            deep = int(duration * rng.uniform(0.18, 0.28))
            rem = int(duration * rng.uniform(0.16, 0.24))
            awake = max(0, duration - light - deep - rem)
            score = int(max(55, min(98, 60 + (deep / max(duration, 1)) * 120 + rng.randint(0, 12))))

            create_sleep_entry(uid, sleep_date_str, fell, woke, duration, light, deep, rem, awake, score)

if __name__ == '__main__':
    main()
