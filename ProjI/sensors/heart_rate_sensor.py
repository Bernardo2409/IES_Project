import requests
import time
import random
import datetime
import os
import pika
import json

# Configuration
ACTIVE_USERS_URL = os.getenv("ACTIVE_USERS_URL", "http://backend:8080/api/users/active")
RABBITMQ_HOST = os.getenv("RABBITMQ_HOST", "rabbitmq")
RABBITMQ_USER = os.getenv("RABBITMQ_USER")
RABBITMQ_PASSWORD = os.getenv("RABBITMQ_PASSWORD")
INTERVAL = float(os.getenv("INTERVAL", "1"))
DEFAULT_USER_ID = os.getenv("USER_ID")
# How often (in seconds) to simulate an emergency burst of 3 unsafe readings
EMERGENCY_INTERVAL = float(os.getenv("EMERGENCY_INTERVAL", "300"))

def get_active_user_ids():
    try:
        response = requests.get(ACTIVE_USERS_URL, timeout=2)
        if response.status_code == 200:
            users = response.json()
            return [user['id'] for user in users]
    except Exception as e:
        print(f"Error fetching active users: {e}")
    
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
        now = datetime.datetime.now(datetime.timezone.utc)
        measured_at = now.isoformat().replace("+00:00", "Z")

        for user_id in user_ids:
            payload = {
                "user_id": int(user_id),
                "reading_type": "HEART_RATE",
                "value": float(hr_value),
                "measured_at": measured_at
            }
            if channel and channel.is_open:
                try:
                    channel.basic_publish(
                        exchange='sensor_exchange',
                        routing_key='sensor.heart_rate',
                        body=json.dumps(payload),
                        properties=pika.BasicProperties(content_type='application/json', delivery_mode=2)
                    )
                    print(f"  → [{i+1}/3] Sent emergency HR {hr_value} BPM for user {user_id}")
                except Exception as e:
                    print(f"  → Error sending emergency reading: {e}")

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
    
    try:
        while True:
            if connection is None or connection.is_closed:
                connection, channel = get_rabbitmq_connection()
                if connection is None:
                    time.sleep(2)
                    continue

            user_ids = get_active_user_ids()
            
            now = datetime.datetime.now(datetime.timezone.utc)
            measured_at = now.isoformat().replace("+00:00", "Z")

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
                    try:
                        channel.basic_publish(
                            exchange='sensor_exchange',
                            routing_key='sensor.heart_rate',
                            body=json.dumps(payload),
                            properties=pika.BasicProperties(content_type='application/json', delivery_mode=2)
                        )
                    except:
                        pass
            
            print(f"[{datetime.datetime.now().strftime('%H:%M:%S')}] HR Sent for users: {user_ids}")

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
