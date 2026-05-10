import requests
import time
import random
import datetime
import os
import pika
import json

# Configuration
API_USERS_URL = os.getenv("BACKEND_URL", "http://backend:8080/api/users")
RABBITMQ_HOST = os.getenv("RABBITMQ_HOST", "localhost")
INTERVAL = float(os.getenv("INTERVAL", "2")) # Update every 2 seconds for movement

# Constants
STRIDE_LENGTH_M = 0.762 # Average stride length in meters

def get_all_user_ids():
    try:
        response = requests.get(API_USERS_URL)
        if response.status_code == 200:
            users = response.json()
            return [user['id'] for user in users]
    except Exception as e:
        print(f"Error fetching users: {e}")
    return [3]

def get_rabbitmq_connection():
    try:
        connection = pika.BlockingConnection(pika.ConnectionParameters(host=RABBITMQ_HOST))
        channel = connection.channel()
        channel.exchange_declare(exchange='sensor_exchange', exchange_type='topic', durable=True)
        return connection, channel
    except Exception as e:
        print(f"Error connecting to RabbitMQ: {e}")
        return None, None

def generate_movement(current_state, total_steps, total_distance_km, interval_seconds):
    """
    Simulates movement, transitioning between resting, walking, and running.
    """
    # State transitions
    rand = random.random()
    if current_state == 'RESTING':
        if rand < 0.1: # 10% chance to start walking
            current_state = 'WALKING'
            # print("--- Event: Started Walking! ---")
    elif current_state == 'WALKING':
        if rand < 0.05: # 5% chance to start running
            current_state = 'RUNNING'
            # print("--- Event: Started Running! ---")
        elif rand < 0.1: # 10% chance to stop and rest
            current_state = 'RESTING'
            # print("--- Event: Stopped to Rest. ---")
    elif current_state == 'RUNNING':
        if rand < 0.15: # 15% chance to slow down to walking
            current_state = 'WALKING'
            # print("--- Event: Slowed down to Walking. ---")
        elif rand < 0.05: # 5% chance to stop completely
            current_state = 'RESTING'
            # print("--- Event: Stopped completely to Rest. ---")

    # Calculate steps based on state
    new_steps_this_interval = 0
    if current_state == 'WALKING':
        # Walking pace: ~1.5 to 2.5 steps per second
        pace = random.uniform(1.5, 2.5)
        new_steps_this_interval = int(pace * interval_seconds)
    elif current_state == 'RUNNING':
        # Running pace: ~2.5 to 4 steps per second
        pace = random.uniform(2.5, 4.0)
        new_steps_this_interval = int(pace * interval_seconds)

    # Accumulate
    total_steps += new_steps_this_interval
    
    # Calculate distance (convert meters to km)
    distance_this_interval_km = (new_steps_this_interval * STRIDE_LENGTH_M) / 1000.0
    total_distance_km += distance_this_interval_km

    return current_state, total_steps, round(total_distance_km, 3)

def publish_reading(channel, user_id, reading_type, value, measured_at):
    payload = {
        "user_id": user_id,
        "reading_type": reading_type,
        "value": value,
        "measured_at": measured_at
    }
    try:
        channel.basic_publish(
            exchange='sensor_exchange',
            routing_key=f'sensor.{reading_type.lower()}',
            body=json.dumps(payload),
            properties=pika.BasicProperties(
                content_type='application/json',
                delivery_mode=2,
            )
        )
        return True, "OK"
    except Exception as e:
        return False, str(e)

def main():
    # Store states for each user
    user_states = {}
    
    print(f"Starting Multi-User Movement Sensor simulation...")
    print(f"Publishing to RabbitMQ at {RABBITMQ_HOST} every {INTERVAL} second(s).")
    print("Press Ctrl+C to stop.")
    
    connection, channel = get_rabbitmq_connection()
    
    try:
        while True:
            # Check connection
            if connection is None or connection.is_closed:
                print("Reconnecting to RabbitMQ...")
                connection, channel = get_rabbitmq_connection()

            user_ids = get_all_user_ids()
            
            now = datetime.datetime.now(datetime.timezone.utc)
            measured_at = now.isoformat().replace("+00:00", "Z")
            
            for user_id in user_ids:
                if user_id not in user_states:
                    user_states[user_id] = {
                        'state': 'RESTING',
                        'steps': 0,
                        'dist': 0.0
                    }
                
                state = user_states[user_id]
                new_state, new_steps, new_dist = generate_movement(
                    state['state'], state['steps'], state['dist'], INTERVAL
                )
                
                user_states[user_id] = {
                    'state': new_state,
                    'steps': new_steps,
                    'dist': new_dist
                }

                if channel and channel.is_open:
                    publish_reading(channel, user_id, "STEPS", new_steps, measured_at)
                    publish_reading(channel, user_id, "DISTANCE", new_dist, measured_at)

            print(f"[{datetime.datetime.now().strftime('%H:%M:%S')}] Sent movement readings for {len(user_ids)} users.")
            time.sleep(INTERVAL)
    except KeyboardInterrupt:
        if connection:
            connection.close()
        print("\nSimulation stopped.")

if __name__ == "__main__":
    main()
