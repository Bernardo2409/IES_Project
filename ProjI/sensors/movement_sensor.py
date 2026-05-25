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
INTERVAL = float(os.getenv("INTERVAL", "2"))

STRIDE_LENGTH_M = 0.762

def generate_movement(current_state, total_steps, total_distance_km, interval_seconds):
    rand = random.random()
    if current_state == 'RESTING':
        if rand < 0.1: current_state = 'WALKING'
    elif current_state == 'WALKING':
        if rand < 0.05: current_state = 'RUNNING'
        elif rand < 0.1: current_state = 'RESTING'
    elif current_state == 'RUNNING':
        if rand < 0.15: current_state = 'WALKING'
        elif rand < 0.05: current_state = 'RESTING'

    new_steps_this_interval = 0
    if current_state == 'WALKING':
        new_steps_this_interval = int(random.uniform(1.5, 2.5) * interval_seconds)
    elif current_state == 'RUNNING':
        new_steps_this_interval = int(random.uniform(2.5, 4.0) * interval_seconds)

    total_steps += new_steps_this_interval
    total_distance_km += (new_steps_this_interval * STRIDE_LENGTH_M) / 1000.0

    return current_state, total_steps, round(total_distance_km, 3)

def main():
    user_states = {}
    print(f"Starting Multi-User Movement Sensor (On-Demand)...")
    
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
            
            if user_ids:
                for user_id in user_ids:
                    if user_id not in user_states:
                        user_states[user_id] = {'state': 'RESTING', 'steps': 0, 'dist': 0.0}
                    
                    state = user_states[user_id]
                    new_state, new_steps, new_dist = generate_movement(state['state'], state['steps'], state['dist'], INTERVAL)
                    user_states[user_id] = {'state': new_state, 'steps': new_steps, 'dist': new_dist}

                    if channel and channel.is_open:
                        for r_type, val in [("STEPS", new_steps), ("DISTANCE", new_dist)]:
                            payload = {"user_id": user_id, "reading_type": r_type, "value": val, "measured_at": measured_at}
                            buffer.append((payload, f'sensor.{r_type.lower()}'))
                print(f"[{datetime.datetime.now().strftime('%H:%M:%S')}] Movement sent for {len(user_ids)} active users.")

            last_flush = maybe_flush_buffer(channel, buffer, last_flush)
            
            time.sleep(INTERVAL)
            
    except KeyboardInterrupt:
        if connection: connection.close()

if __name__ == "__main__":
    main()
