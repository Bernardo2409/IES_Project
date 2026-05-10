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
INTERVAL = float(os.getenv("INTERVAL", "1")) # Update every 1 second

def get_all_user_ids():
    try:
        response = requests.get(API_USERS_URL)
        if response.status_code == 200:
            users = response.json()
            return [user['id'] for user in users]
    except Exception as e:
        print(f"Error fetching users: {e}")
    return [3] # Fallback to user 3 if API fails

def get_rabbitmq_connection():
    try:
        connection = pika.BlockingConnection(pika.ConnectionParameters(host=RABBITMQ_HOST))
        channel = connection.channel()
        channel.exchange_declare(exchange='sensor_exchange', exchange_type='topic', durable=True)
        return connection, channel
    except Exception as e:
        print(f"Error connecting to RabbitMQ: {e}")
        return None, None

def generate_heart_rate(current_hr):
    """
    Simulates a heart rate with small variations and occasional spikes/drops.
    """
    # Normal variation: small steps between -2 and 2
    variation = random.randint(-2, 2)
    new_hr = current_hr + variation
    
    # Smooth return to baseline (around 75) if it gets too high or low
    baseline = 75
    # Calculate drift towards baseline using integer division
    drift = (baseline - new_hr) // 20
    new_hr += drift

    # Random Events
    rand = random.random()
    if rand < 0.02: # 2% chance of a "scare" (spike)
        print("--- Event: Sudden Spike! ---")
        new_hr += random.randint(15, 30)
    elif rand < 0.03: # 1% chance of a "faint" or "rest" (drop)
        print("--- Event: Sudden Drop! ---")
        new_hr -= random.randint(10, 20)

    # Physical limits
    new_hr = max(40, min(new_hr, 180))
    
    return new_hr

def main():
    # Store heart rates for each user
    user_heart_rates = {}
    
    print(f"Starting Multi-User Heart Rate Sensor simulation...")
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
                # Initialize or update HR for this user
                if user_id not in user_heart_rates:
                    user_heart_rates[user_id] = 75
                
                user_heart_rates[user_id] = generate_heart_rate(user_heart_rates[user_id])
                current_hr = user_heart_rates[user_id]
                
                payload = {
                    "user_id": user_id,
                    "reading_type": "HEART_RATE",
                    "value": current_hr,
                    "measured_at": measured_at
                }
                
                if channel and channel.is_open:
                    try:
                        channel.basic_publish(
                            exchange='sensor_exchange',
                            routing_key='sensor.heart_rate',
                            body=json.dumps(payload),
                            properties=pika.BasicProperties(
                                content_type='application/json',
                                delivery_mode=2,
                            )
                        )
                    except Exception as e:
                        print(f"Error publishing for user {user_id}: {e}")
            
            print(f"[{datetime.datetime.now().strftime('%H:%M:%S')}] Sent HR readings for {len(user_ids)} users.")
            time.sleep(INTERVAL)
    except KeyboardInterrupt:
        if connection:
            connection.close()
        print("\nSimulation stopped.")

if __name__ == "__main__":
    main()
