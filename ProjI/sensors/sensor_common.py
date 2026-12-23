import datetime
import json
import os
import random
import time

import pika
import requests

ACTIVE_USERS_URL = os.getenv("ACTIVE_USERS_URL", "http://backend:8080/api/users/active")
RABBITMQ_HOST = os.getenv("RABBITMQ_HOST", "rabbitmq")
RABBITMQ_USER = os.getenv("RABBITMQ_USER")
RABBITMQ_PASSWORD = os.getenv("RABBITMQ_PASSWORD")
INTERNAL_HEADERS = {"X-Internal-Token": os.getenv("INTERNAL_API_TOKEN", "")}
DEFAULT_USER_ID = os.getenv("USER_ID")

BATCH_SIZE = int(os.getenv("BATCH_SIZE", "20"))
MAX_BUFFER_SECONDS = float(os.getenv("MAX_BUFFER_SECONDS", "2"))
PUBLISH_MAX_RETRIES = int(os.getenv("PUBLISH_MAX_RETRIES", "3"))
RETRY_BASE_SECONDS = float(os.getenv("RETRY_BASE_SECONDS", "0.5"))
RETRY_CAP_SECONDS = float(os.getenv("RETRY_CAP_SECONDS", "5"))


def utc_now_iso():
    return datetime.datetime.now(datetime.timezone.utc).isoformat()


def sleep_with_jitter(base_seconds, attempt, cap_seconds):
    delay = min(cap_seconds, base_seconds * (2 ** attempt))
    delay = delay * (0.5 + random.random())
    time.sleep(delay)


def get_active_user_ids():
    try:
        response = requests.get(ACTIVE_USERS_URL, headers=INTERNAL_HEADERS, timeout=2)
        if response.status_code == 200:
            users = response.json()
            return [user["id"] for user in users]
        print(f"Error fetching active users: HTTP {response.status_code} (check INTERNAL_API_TOKEN)")
    except Exception as e:
        print(f"Error fetching active users: {e}")
    if DEFAULT_USER_ID:
        return [int(DEFAULT_USER_ID)]
    return []


def get_rabbitmq_connection(attempt=0):
    try:
        credentials = (
            pika.PlainCredentials(RABBITMQ_USER, RABBITMQ_PASSWORD)
            if RABBITMQ_USER and RABBITMQ_PASSWORD
            else None
        )
        connection = pika.BlockingConnection(
            pika.ConnectionParameters(
                host=RABBITMQ_HOST,
                credentials=credentials,
                connection_attempts=3,
                retry_delay=2,
            )
        )
        channel = connection.channel()
        channel.exchange_declare(exchange="sensor_exchange", exchange_type="topic", durable=True)
        return connection, channel
    except Exception as e:
        print(f"Error connecting to RabbitMQ at {RABBITMQ_HOST}: {e}. Retrying with backoff...")
        sleep_with_jitter(RETRY_BASE_SECONDS, attempt, RETRY_CAP_SECONDS)
        return None, None


def publish_with_retry(channel, payload, routing_key):
    if not channel or not channel.is_open:
        return False
    body = json.dumps(payload)
    for attempt in range(PUBLISH_MAX_RETRIES):
        try:
            channel.basic_publish(
                exchange="sensor_exchange",
                routing_key=routing_key,
                body=body,
                properties=pika.BasicProperties(
                    content_type="application/json",
                    delivery_mode=2,
                ),
            )
            return True
        except Exception as e:
            if attempt == PUBLISH_MAX_RETRIES - 1:
                print(f"Error sending reading: {e}")
                return False
            sleep_with_jitter(RETRY_BASE_SECONDS, attempt, RETRY_CAP_SECONDS)
    return False


def maybe_flush_buffer(channel, buffer, last_flush):
    if buffer and (
        len(buffer) >= BATCH_SIZE
        or (time.monotonic() - last_flush) >= MAX_BUFFER_SECONDS
    ):
        for payload, routing_key in buffer:
            publish_with_retry(channel, payload, routing_key)
        buffer.clear()
        return time.monotonic()
    return last_flush
