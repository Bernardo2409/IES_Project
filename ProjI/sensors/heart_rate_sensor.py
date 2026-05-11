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
INTERVAL = float(os.getenv("INTERVAL", "1"))
DEFAULT_USER_ID = os.getenv("USER_ID")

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
        connection = pika.BlockingConnection(pika.ConnectionParameters(host=RABBITMQ_HOST, connection_attempts=3, retry_delay=2))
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

def main():
    user_heart_rates = {}
    print(f"Starting Multi-User Heart Rate Sensor (On-Demand)...")
    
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
            time.sleep(INTERVAL)
            
    except KeyboardInterrupt:
        if connection: connection.close()

if __name__ == "__main__":
    main()
