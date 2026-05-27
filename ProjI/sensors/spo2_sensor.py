import time
import random
import datetime
import os
from sensor_common import (
    get_active_user_ids,
    get_rabbitmq_connection,
    maybe_flush_buffer,
    utc_now_iso,
)

# Configuration
INTERVAL = float(os.getenv("INTERVAL", "5"))

def generate_spo2():
    # Typical healthy range 95-100, occasional dips
    base = random.randint(95, 99)
    if random.random() < 0.02:
        base -= random.randint(3, 6)
    return max(85, min(100, base))

def main():
    print("Starting SPO2 Sensor...")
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
                value = generate_spo2()
                payload = {
                    "user_id": int(user_id),
                    "reading_type": "SPO2",
                    "value": float(value),
                    "measured_at": measured_at
                }
                if channel and channel.is_open:
                    buffer.append((payload, 'sensor.spo2'))

            print(f"[{datetime.datetime.now().strftime('%H:%M:%S')}] SPO2 sent for users: {user_ids}")

            last_flush = maybe_flush_buffer(channel, buffer, last_flush)
            time.sleep(INTERVAL)
    except KeyboardInterrupt:
        if connection:
            connection.close()

if __name__ == '__main__':
    main()
