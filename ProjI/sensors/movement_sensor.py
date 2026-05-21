import requests
import time
import random
import datetime
from zoneinfo import ZoneInfo
import os
import pika
import json

# Configuration
ACTIVE_USERS_URL = os.getenv("ACTIVE_USERS_URL", "http://backend:8080/api/users/active")
RABBITMQ_HOST = os.getenv("RABBITMQ_HOST", "rabbitmq")
RABBITMQ_USER = os.getenv("RABBITMQ_USER")
RABBITMQ_PASSWORD = os.getenv("RABBITMQ_PASSWORD")
INTERVAL = float(os.getenv("INTERVAL", "2"))
DEFAULT_USER_ID = os.getenv("USER_ID")

STRIDE_LENGTH_M = 0.762

def get_active_user_ids():
    try:
        response = requests.get(ACTIVE_USERS_URL, timeout=2)
        if response.status_code == 200:
            users = response.json()
            return [user['id'] for user in users]
        else:
            print(f"Error fetching active users: Status {response.status_code}")
    except Exception as e:
        print(f"Connection error to backend: {e}")
    
    # Fallback to DEFAULT_USER_ID if provided
    if DEFAULT_USER_ID:
        return [int(DEFAULT_USER_ID)]
    return []

def get_rabbitmq_connection():
    try:
        credentials = pika.PlainCredentials(RABBITMQ_USER, RABBITMQ_PASSWORD) if RABBITMQ_USER and RABBITMQ_PASSWORD else None
        connection = pika.BlockingConnection(pika.ConnectionParameters(host=RABBITMQ_HOST, credentials=credentials, connection_attempts=3, retry_delay=2))
        channel = connection.channel()
        channel.exchange_declare(exchange='sensor_exchange', exchange_type='topic', durable=True)
        return connection, channel
    except Exception as e:
        print(f"Error connecting to RabbitMQ at {RABBITMQ_HOST}: {e}. Retrying in 5s...")
        time.sleep(5)
        return None, None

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
    
    try:
        while True:
            if connection is None or connection.is_closed:
                connection, channel = get_rabbitmq_connection()
                if connection is None: continue

            user_ids = get_active_user_ids()
            now = datetime.datetime.now(ZoneInfo("Europe/Lisbon"))
            measured_at = now.isoformat()
            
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
                            channel.basic_publish(
                                exchange='sensor_exchange',
                                routing_key=f'sensor.{r_type.lower()}',
                                body=json.dumps(payload),
                                properties=pika.BasicProperties(content_type='application/json', delivery_mode=2)
                            )
                print(f"[{datetime.datetime.now().strftime('%H:%M:%S')}] Movement sent for {len(user_ids)} active users.")
            
            time.sleep(INTERVAL)
            
    except KeyboardInterrupt:
        if connection: connection.close()

if __name__ == "__main__":
    main()
