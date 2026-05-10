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
USER_ID = int(os.getenv("USER_ID", "3"))  # Default user ID
INTERVAL = float(os.getenv("INTERVAL", "1")) # Update every 1 second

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
    current_hr = 75
    print(f"Starting Heart Rate Sensor simulation for User {USER_ID}...")
    print(f"Publishing to RabbitMQ at {RABBITMQ_HOST} every {INTERVAL} second(s).")
    print("Press Ctrl+C to stop.")
    
    connection, channel = get_rabbitmq_connection()
    
    try:
        while True:
            # Check connection
            if connection is None or connection.is_closed:
                print("Reconnecting to RabbitMQ...")
                connection, channel = get_rabbitmq_connection()

            current_hr = generate_heart_rate(current_hr)
            
            now = datetime.datetime.now(datetime.timezone.utc)
            measured_at = now.isoformat().replace("+00:00", "Z")
            
            payload = {
                "user_id": USER_ID,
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
                            delivery_mode=2, # make message persistent
                        )
                    )
                    print(f"[{datetime.datetime.now().strftime('%H:%M:%S')}] HR: {current_hr} BPM - Sent to RabbitMQ")
                except Exception as e:
                    print(f"Error publishing to RabbitMQ: {e}")
            else:
                print("RabbitMQ channel is not open. Skipping this reading.")
            
            time.sleep(INTERVAL)
    except KeyboardInterrupt:
        if connection:
            connection.close()
        print("\nSimulation stopped.")

if __name__ == "__main__":
    main()
