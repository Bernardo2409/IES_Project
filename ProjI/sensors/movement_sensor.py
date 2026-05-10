import requests
import time
import random
import datetime
import os
import pika
import json

# Configuration
API_URL = os.getenv("BACKEND_URL", "http://localhost:8080/api/readings")
RABBITMQ_HOST = os.getenv("RABBITMQ_HOST", "localhost")
USER_ID = int(os.getenv("USER_ID", "3"))
INTERVAL = float(os.getenv("INTERVAL", "2")) # Update every 2 seconds for movement

# Constants
STRIDE_LENGTH_M = 0.762 # Average stride length in meters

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
            print("--- Event: Started Walking! ---")
    elif current_state == 'WALKING':
        if rand < 0.05: # 5% chance to start running
            current_state = 'RUNNING'
            print("--- Event: Started Running! ---")
        elif rand < 0.1: # 10% chance to stop and rest
            current_state = 'RESTING'
            print("--- Event: Stopped to Rest. ---")
    elif current_state == 'RUNNING':
        if rand < 0.15: # 15% chance to slow down to walking
            current_state = 'WALKING'
            print("--- Event: Slowed down to Walking. ---")
        elif rand < 0.05: # 5% chance to stop completely
            current_state = 'RESTING'
            print("--- Event: Stopped completely to Rest. ---")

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

def publish_reading(channel, reading_type, value, measured_at):
    payload = {
        "user_id": USER_ID,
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
    # Initial state
    current_state = 'RESTING'
    total_steps = 0
    total_distance_km = 0.0
    
    print(f"Starting Movement Sensor simulation for User {USER_ID}...")
    print(f"Publishing to RabbitMQ at {RABBITMQ_HOST} every {INTERVAL} second(s).")
    print("Press Ctrl+C to stop.")
    
    connection, channel = get_rabbitmq_connection()
    
    try:
        while True:
            # Check connection
            if connection is None or connection.is_closed:
                print("Reconnecting to RabbitMQ...")
                connection, channel = get_rabbitmq_connection()

            current_state, total_steps, total_distance_km = generate_movement(
                current_state, total_steps, total_distance_km, INTERVAL
            )
            
            now = datetime.datetime.now(datetime.timezone.utc)
            measured_at = now.isoformat().replace("+00:00", "Z")
            
            if channel and channel.is_open:
                # Send STEPS
                success_steps, msg_steps = publish_reading(channel, "STEPS", total_steps, measured_at)
                
                # Send DISTANCE
                success_dist, msg_dist = publish_reading(channel, "DISTANCE", total_distance_km, measured_at)
                
                time_str = datetime.datetime.now().strftime('%H:%M:%S')
                
                if success_steps and success_dist:
                    print(f"[{time_str}] State: {current_state:<8} | Steps: {total_steps} | Dist: {total_distance_km:.3f} km - Sent to RabbitMQ")
                else:
                    err_msg = ""
                    if not success_steps: err_msg += f"Steps Error: {msg_steps} | "
                    if not success_dist: err_msg += f"Dist Error: {msg_dist}"
                    print(f"[{time_str}] Failed to publish data: {err_msg}")
            else:
                print("RabbitMQ channel is not open. Skipping this reading.")
            
            time.sleep(INTERVAL)
    except KeyboardInterrupt:
        if connection:
            connection.close()
        print("\nSimulation stopped.")

if __name__ == "__main__":
    main()
