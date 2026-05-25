import requests
import datetime
from zoneinfo import ZoneInfo
import os
import random
import time
import math
import json

# Configuration
BACKEND_BASE = os.getenv("BACKEND_BASE", "http://backend:8080/api")
ACTIVE_USERS_URL = os.getenv("ACTIVE_USERS_URL", BACKEND_BASE + "/users/active")
CHECK_INTERVAL_SECONDS = int(os.getenv("CHECK_INTERVAL_SECONDS", "120"))


def seeded_random(user_id, date_value):
    seed = f"{user_id}-{date_value.isoformat()}"
    return random.Random(seed)

def get_all_user_ids():
    try:
        resp = requests.get(ACTIVE_USERS_URL, timeout=2)
        if resp.status_code == 200:
            users = resp.json()
            return [int(user["id"]) for user in users]
        print(f"Error fetching active users: HTTP {resp.status_code} {resp.text}")
    except Exception as e:
        print("Error fetching active users:", e)
    return []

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
        "sleep_score": sleep_score,
        "recovery_signals": json.dumps(build_recovery_signals(sleep_score, awake_minutes), separators=(",", ":"))
    }
    try:
        resp = requests.post(f"{BACKEND_BASE}/sleep/internal/backfill", json=payload, timeout=3)
        if resp.status_code == 200:
            print(f"Created sleep for user {user_id} on {date}")
            return True
        else:
            print(f"Failed to create sleep for {user_id}: {resp.status_code} {resp.text}")
    except Exception as e:
        print("Error creating sleep entry:", e)
    return False


def update_sleep_entry(sleep_id, payload):
    try:
        resp = requests.put(f"{BACKEND_BASE}/sleep/{sleep_id}", json=payload, timeout=3)
        if resp.status_code == 200:
            print(f"Updated sleep {sleep_id}")
            return True
        print(f"Failed to update sleep {sleep_id}: {resp.status_code} {resp.text}")
    except Exception as e:
        print("Error updating sleep entry:", e)
    return False


def fetch_sleep_entries(user_id):
    try:
        resp = requests.get(f"{BACKEND_BASE}/sleep?userId={user_id}&limit=1000", timeout=3)
        if resp.status_code == 200:
            return resp.json()
    except Exception as e:
        print("Error fetching sleep entries:", e)
    return []


def build_recovery_signals(sleep_score, awake_minutes):
    spo2_avg = max(90, min(99, 92 + round(sleep_score / 10)))
    stress_avg = max(0, min(100, 100 - sleep_score + round(awake_minutes / 4)))
    points = []

    for index in range(14):
        total_minutes = 23 * 60 + index * 30
        hours = (total_minutes // 60) % 24
        minutes = total_minutes % 60
        wave = math.sin((index / 13) * math.pi * 2)
        spo2 = max(88, min(100, round(spo2_avg + wave * 1.5 + (1 if index % 3 == 0 else 0))))
        stress = max(0, min(100, round(stress_avg + wave * 8 + (-2 if index % 2 == 0 else 3))))

        points.append({
            "time": f"{hours:02d}:{minutes:02d}",
            "spo2": spo2,
            "stress": stress,
        })

    return points


def make_sleep_payload(entry, recovery_signals):
    return {
        "user_id": entry["user_id"],
        "sleep_date": entry["sleep_date"],
        "fell_asleep_at": entry["fell_asleep_at"],
        "woke_up_at": entry["woke_up_at"],
        "duration_minutes": entry["duration_minutes"],
        "light_minutes": entry.get("light_minutes"),
        "deep_minutes": entry.get("deep_minutes"),
        "rem_minutes": entry.get("rem_minutes"),
        "awake_minutes": entry.get("awake_minutes"),
        "sleep_score": entry.get("sleep_score"),
        "recovery_signals": json.dumps(recovery_signals, separators=(",", ":")),
    }


def extract_existing_sleep_dates(entries):
    existing_dates = set()
    for entry in entries:
        sleep_date = entry.get("sleep_date")
        if sleep_date:
            existing_dates.add(str(sleep_date))
    return existing_dates


def ensure_sleep_history_for_user(uid, today_lisbon):
    existing_entries = fetch_sleep_entries(uid)
    existing_dates = extract_existing_sleep_dates(existing_entries)

    for days_ago in range(6, -1, -1):
        sleep_date = today_lisbon - datetime.timedelta(days=days_ago)
        sleep_date_str = sleep_date.isoformat()

        if sleep_date_str in existing_dates:
            print(f"Sleep already exists for user {uid} on {sleep_date_str}")
            continue

        rng = seeded_random(uid, sleep_date)
        fell_date = sleep_date - datetime.timedelta(days=1)

        fell_hour = 22 + rng.randint(0, 1)
        fell_minute = rng.randint(0, 59)
        fell_dt = datetime.datetime.combine(fell_date, datetime.time(fell_hour % 24, fell_minute, 0), tzinfo=ZoneInfo("Europe/Lisbon"))

        wake_hour = 6 + rng.randint(0, 1)
        wake_minute = rng.randint(0, 59)
        woke_dt = datetime.datetime.combine(sleep_date, datetime.time(wake_hour, wake_minute, 0), tzinfo=ZoneInfo("Europe/Lisbon"))

        duration = int((woke_dt - fell_dt).total_seconds() / 60)
        fell = fell_dt.isoformat()
        woke = woke_dt.isoformat()

        light = int(duration * rng.uniform(0.45, 0.6))
        deep = int(duration * rng.uniform(0.18, 0.28))
        rem = int(duration * rng.uniform(0.16, 0.24))
        awake = max(0, duration - light - deep - rem)
        score = int(max(55, min(98, 60 + (deep / max(duration, 1)) * 120 + rng.randint(0, 12))))

        create_sleep_entry(uid, sleep_date_str, fell, woke, duration, light, deep, rem, awake, score)

    for entry in existing_entries:
        recovery_signals = entry.get("recovery_signals")
        if recovery_signals:
            continue

        recovery_points = build_recovery_signals(int(entry.get("sleep_score") or 0), int(entry.get("awake_minutes") or 0))
        update_sleep_entry(entry["id"], make_sleep_payload(entry, recovery_points))

def main():
    print(f"Starting sleep backfill loop every {CHECK_INTERVAL_SECONDS}s...")

    while True:
        now_lisbon = datetime.datetime.now(ZoneInfo("Europe/Lisbon"))
        today_lisbon = now_lisbon.date()

        users = get_all_user_ids()
        if not users:
            print("No users found.")
        else:
            print(f"Checking {len(users)} user(s) for missing sleep data: {users}")

        for uid in users:
            ensure_sleep_history_for_user(uid, today_lisbon)

        time.sleep(CHECK_INTERVAL_SECONDS)

if __name__ == '__main__':
    main()
