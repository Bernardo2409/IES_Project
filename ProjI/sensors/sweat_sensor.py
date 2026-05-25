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
INTERVAL = float(os.getenv("INTERVAL", "10"))

def generate_sweat_ml():
    # Simple model: rest -> small values, active -> higher values
    base = random.randint(0, 60)
    if random.random() < 0.15:
        base += random.randint(20, 200)
    return max(0, base)

def main():
    print("Starting Sweat Sensor...")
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
                value = float(generate_sweat_ml())
                payload = {
                    "user_id": int(user_id),
                    "reading_type": "SWEAT",
                    "value": value,
                    "measured_at": measured_at
                }
                if channel and channel.is_open:
                    buffer.append((payload, 'sensor.sweat'))

            print(f"[{datetime.datetime.now().strftime('%H:%M:%S')}] SWEAT sent for users: {user_ids}")

            last_flush = maybe_flush_buffer(channel, buffer, last_flush)
            time.sleep(INTERVAL)
    except KeyboardInterrupt:
        if connection:
            connection.close()

if __name__ == '__main__':
    main()
