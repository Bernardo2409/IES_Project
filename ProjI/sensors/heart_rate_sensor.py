import time
import random
import datetime
import os
from sensor_common import (
    get_active_user_ids,
    get_rabbitmq_connection,
    maybe_flush_buffer,
    publish_with_retry,
    utc_now_iso,
)

# Configuration
INTERVAL = float(os.getenv("INTERVAL", "1"))
# How often (in seconds) to simulate an emergency burst of 3 unsafe readings
EMERGENCY_INTERVAL = float(os.getenv("EMERGENCY_INTERVAL", "300"))


def generate_heart_rate(current_hr):
    variation = random.randint(-2, 2)
    new_hr = current_hr + variation
    baseline = 75
    drift = (baseline - new_hr) // 20
    new_hr += drift

    rand = random.random()
    if rand < 0.02: new_hr += random.randint(15, 30)
    elif rand < 0.03: new_hr -= random.randint(10, 20)

    return max(40, min(new_hr, 180))

def simulate_emergency(channel, user_ids, emergency_values=[130, 140, 150]):
 
    print(f"\n  [EMERGENCY SIMULATION] Sending {len(emergency_values)} consecutive unsafe readings...")
    for i, hr_value in enumerate(emergency_values):
        measured_at = utc_now_iso()

        for user_id in user_ids:
            payload = {
                "user_id": int(user_id),
                "reading_type": "HEART_RATE",
                "value": float(hr_value),
                "measured_at": measured_at
            }
            if publish_with_retry(channel, payload, 'sensor.heart_rate'):
                print(f"  → [{i+1}/3] Sent emergency HR {hr_value} BPM for user {user_id}")

        # Wait 3s between readings so the frontend polling (2000ms) picks each one individually
        if i < len(emergency_values) - 1:
            time.sleep(3)

    print("  [EMERGENCY SIMULATION] Done.\n")

def main():
    user_heart_rates = {}
    last_emergency_time = 0
    print(f"Starting Multi-User Heart Rate Sensor (On-Demand)...")
    print(f"Emergency simulation every {EMERGENCY_INTERVAL}s (3 consecutive unsafe readings spaced 3s apart)")
    
    connection, channel = get_rabbitmq_connection()
    retry_attempt = 0
    buffer = []
    last_flush = time.monotonic()
    
    try:
        while True:
            if connection is None or connection.is_closed:
                connection, channel = get_rabbitmq_connection(retry_attempt)
                if connection is None:
                    retry_attempt += 1
                    buffer.clear()
                    continue
                retry_attempt = 0

            user_ids = get_active_user_ids()
            
            measured_at = utc_now_iso()

            for user_id in user_ids:
                if user_id not in user_heart_rates:
                    user_heart_rates[user_id] = 75
                
                user_heart_rates[user_id] = generate_heart_rate(user_heart_rates[user_id])
                current_hr = user_heart_rates[user_id]
                
                payload = {
                    "user_id": int(user_id),
                    "reading_type": "HEART_RATE",
                    "value": float(current_hr),
                    "measured_at": measured_at
                }
                
                if channel and channel.is_open:
                    buffer.append((payload, 'sensor.heart_rate'))
            
            print(f"[{datetime.datetime.now().strftime('%H:%M:%S')}] HR Sent for users: {user_ids}")

            last_flush = maybe_flush_buffer(channel, buffer, last_flush)

            # Periodically simulate an emergency: 3 consecutive unsafe readings spaced 3s apart
            now_ts = time.time()
            if user_ids and now_ts - last_emergency_time >= EMERGENCY_INTERVAL:
                last_emergency_time = now_ts
                simulate_emergency(channel, user_ids)
                # Reset internal HR tracking to baseline after emergency so the next
                # normal reading drops back to a safe range (count resets in frontend)
                for uid in user_ids:
                    user_heart_rates[uid] = 75

            time.sleep(INTERVAL)
            
    except KeyboardInterrupt:
        if connection: connection.close()

if __name__ == "__main__":
    main()
