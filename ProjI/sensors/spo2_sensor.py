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
INTERVAL = float(os.getenv("INTERVAL", "5"))
DEFAULT_USER_ID = os.getenv("USER_ID")

def get_active_user_ids():
    try:
        response = requests.get(ACTIVE_USERS_URL, timeout=2)
        if response.status_code == 200:
            users = response.json()
            return [user['id'] for user in users]
    except Exception as e:
        print(f"Error fetching active users: {e}")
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

def generate_spo2():
    # Typical healthy range 95-100, occasional dips
    base = random.randint(95, 99)
    if random.random() < 0.02:
        base -= random.randint(3, 6)
    return max(85, min(100, base))

def main():
    print("Starting SPO2 Sensor...")
    connection, channel = get_rabbitmq_connection()
    try:
        while True:
            if connection is None or connection.is_closed:
                connection, channel = get_rabbitmq_connection()
                if connection is None:
                    time.sleep(2)
                    continue

            user_ids = get_active_user_ids()
            now = datetime.datetime.now(ZoneInfo("Europe/Lisbon"))
            measured_at = now.isoformat()

            for user_id in user_ids:
                value = generate_spo2()
                payload = {
                    "user_id": int(user_id),
                    "reading_type": "SPO2",
                    "value": float(value),
                    "measured_at": measured_at
                }
                try:
                    if channel and channel.is_open:
                        channel.basic_publish(
                            exchange='sensor_exchange',
                            routing_key='sensor.spo2',
                            body=json.dumps(payload),
                            properties=pika.BasicProperties(content_type='application/json', delivery_mode=2)
                        )
                except Exception:
                    pass

            print(f"[{datetime.datetime.now().strftime('%H:%M:%S')}] SPO2 sent for users: {user_ids}")
            time.sleep(INTERVAL)
    except KeyboardInterrupt:
        if connection:
            connection.close()

if __name__ == '__main__':
    main()
lose()

if __name__ == '__main__':
    main()
