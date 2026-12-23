import requests
import datetime
from zoneinfo import ZoneInfo
import os
import random
import time
import math
import json

from sensor_common import (
    INTERNAL_HEADERS,
    get_active_user_ids,
    get_rabbitmq_connection,
    publish_with_retry,
)

# Configuration
BACKEND_BASE = os.getenv("BACKEND_BASE", "http://backend:8080/api")
CHECK_INTERVAL_SECONDS = int(os.getenv("CHECK_INTERVAL_SECONDS", "120"))


def seeded_random(user_id, date_value):
    seed = f"{user_id}-{date_value.isoformat()}"
    return random.Random(seed)

def user_profile_rng(user_id):
    return random.Random(f"profile-{user_id}")

def create_sleep_entry(channel, user_id, date, fell_asleep, woke_up, duration_minutes, light_minutes, deep_minutes, rem_minutes, awake_minutes, sleep_score):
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
    if publish_with_retry(channel, payload, "sensor.sleep"):
        print(f"Created sleep for user {user_id} on {date}")
        return True
    return False


def fetch_sleep_dates(user_id, from_date, to_date):
    try:
        resp = requests.get(
            f"{BACKEND_BASE}/sleep/internal/dates?userId={user_id}&from={from_date}&to={to_date}",
            headers=INTERNAL_HEADERS,
            timeout=3,
        )
        if resp.status_code == 200:
            return set(resp.json())
    except Exception as e:
        print("Error fetching sleep dates:", e)
    return set()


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


def ensure_sleep_history_for_user(channel, uid, today_lisbon):
    start_date = today_lisbon - datetime.timedelta(days=6)
    end_date = today_lisbon
    existing_dates = fetch_sleep_dates(uid, start_date.isoformat(), end_date.isoformat())

    if len(existing_dates) >= 7:
        print(f"Sleep already complete for user {uid} in last 7 days.")
        return

    profile = user_profile_rng(uid)
    bedtime_bias_minutes = profile.randint(-90, 90)
    wake_bias_minutes = profile.randint(-45, 60)
    duration_bias_minutes = profile.randint(-60, 90)
    deep_bias = profile.uniform(-0.05, 0.06)
    rem_bias = profile.uniform(-0.05, 0.05)

    for days_ago in range(6, -1, -1):
        sleep_date = today_lisbon - datetime.timedelta(days=days_ago)
        sleep_date_str = sleep_date.isoformat()

        if sleep_date_str in existing_dates:
            print(f"Sleep already exists for user {uid} on {sleep_date_str}")
            continue

        rng = seeded_random(uid, sleep_date)
        fell_date = sleep_date - datetime.timedelta(days=1)

        base_fell_minutes = (22 * 60) + rng.randint(0, 90) + bedtime_bias_minutes
        fell_hour = (base_fell_minutes // 60) % 24
        fell_minute = base_fell_minutes % 60
        fell_dt = datetime.datetime.combine(fell_date, datetime.time(fell_hour % 24, fell_minute, 0), tzinfo=ZoneInfo("Europe/Lisbon"))

        base_wake_minutes = (6 * 60) + rng.randint(0, 75) + wake_bias_minutes
        wake_hour = (base_wake_minutes // 60) % 24
        wake_minute = base_wake_minutes % 60
        woke_dt = datetime.datetime.combine(sleep_date, datetime.time(wake_hour, wake_minute, 0), tzinfo=ZoneInfo("Europe/Lisbon"))

        duration = int((woke_dt - fell_dt).total_seconds() / 60) + duration_bias_minutes
        duration = max(240, min(540, duration))
        fell = fell_dt.isoformat()
        woke = woke_dt.isoformat()

        light_ratio = max(0.35, min(0.65, rng.uniform(0.45, 0.6) - deep_bias - rem_bias))
        deep_ratio = max(0.12, min(0.35, rng.uniform(0.18, 0.28) + deep_bias))
        rem_ratio = max(0.12, min(0.32, rng.uniform(0.16, 0.24) + rem_bias))

        total_ratio = light_ratio + deep_ratio + rem_ratio
        light_ratio /= total_ratio
        deep_ratio /= total_ratio
        rem_ratio /= total_ratio

        light = int(duration * light_ratio)
        deep = int(duration * deep_ratio)
        rem = int(duration * rem_ratio)
        awake = max(0, duration - light - deep - rem)
        score = int(max(50, min(99, 55 + (deep / max(duration, 1)) * 140 + rng.randint(0, 18))))

        create_sleep_entry(channel, uid, sleep_date_str, fell, woke, duration, light, deep, rem, awake, score)


def ensure_channel(connection, channel, retry_attempt):
    if connection is None or connection.is_closed or channel is None or channel.is_closed:
        connection, channel = get_rabbitmq_connection(retry_attempt)
        if connection is None or channel is None or channel.is_closed:
            return None, None, retry_attempt + 1
        return connection, channel, 0
    return connection, channel, retry_attempt

def main():
    print(f"Starting sleep backfill loop every {CHECK_INTERVAL_SECONDS}s...")

    connection, channel = get_rabbitmq_connection()
    retry_attempt = 0

    while True:
        now_lisbon = datetime.datetime.now(ZoneInfo("Europe/Lisbon"))
        today_lisbon = now_lisbon.date()

        connection, channel, retry_attempt = ensure_channel(connection, channel, retry_attempt)
        if connection is None or channel is None:
            time.sleep(2)
            continue

        users = get_active_user_ids()
        if not users:
            print("No active users available; skipping this cycle.")
            time.sleep(CHECK_INTERVAL_SECONDS)
            continue

        print(f"Checking {len(users)} user(s) for missing sleep data: {users}")

        for uid in users:
            connection, channel, retry_attempt = ensure_channel(connection, channel, retry_attempt)
            if connection is None or channel is None:
                break
            ensure_sleep_history_for_user(channel, uid, today_lisbon)

        time.sleep(CHECK_INTERVAL_SECONDS)

if __name__ == '__main__':
    main()
