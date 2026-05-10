import requests
import time
import random
import datetime
import os

# Configuration
API_URL = os.getenv("BACKEND_URL", "http://localhost:8080/api/readings")
USER_ID = int(os.getenv("USER_ID", "3"))  # Default user ID
INTERVAL = float(os.getenv("INTERVAL", "1")) # Update every 1 second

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
    print(f"Sending data to {API_URL} every {INTERVAL} second(s).")
    print("Press Ctrl+C to stop.")
    
    # Using a Session to reuse the underlying TCP connection for better performance
    session = requests.Session()
    
    try:
        while True:
            current_hr = generate_heart_rate(current_hr)
            
            now = datetime.datetime.now(datetime.timezone.utc)
            measured_at = now.isoformat().replace("+00:00", "Z")
            
            payload = {
                "user_id": USER_ID,
                "reading_type": "HEART_RATE",
                "value": current_hr,
                "measured_at": measured_at
            }
            
            try:
                # Added a timeout to prevent the script from hanging indefinitely
                response = session.post(API_URL, json=payload, timeout=5)
                # Allowing 200 (OK) and 201 (Created)
                if response.status_code in (200, 201):
                    print(f"[{datetime.datetime.now().strftime('%H:%M:%S')}] HR: {current_hr} BPM - Sent successfully")
                else:
                    print(f"Failed to send data: {response.status_code} - {response.text}")
            except requests.exceptions.RequestException as e:
                print(f"Error connecting to backend: {e}")
            
            time.sleep(INTERVAL)
    except KeyboardInterrupt:
        print("\nSimulation stopped.")

if __name__ == "__main__":
    main()
