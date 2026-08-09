import pandas as pd
import requests
import time
import random
import os

API_URL = "http://localhost:8000/transactions/live"
DATA_PATH = os.getenv("DATA_PATH", "../ml/creditcard.csv")

def run_simulator():
    print(f"Loading dataset from {DATA_PATH}...")
    try:
        df = pd.read_csv(DATA_PATH)
    except FileNotFoundError:
        print(f"Error: Could not find dataset at {DATA_PATH}")
        return

    print("Dataset loaded. Separating fraud and normal transactions...")
    fraud_df = df[df['Class'] == 1]
    normal_df = df[df['Class'] == 0]
    
    print("Clearing the existing database records...")
    try:
        requests.delete("http://localhost:8000/reset")
    except Exception as e:
        print(f"Could not reach API to reset: {e}")

    print("Starting transaction simulation...")
    
    try:
        while True:
            # Randomly decide whether to send a normal transaction or inject a fraud one
            # To make it interesting for the dashboard, let's inject fraud ~5% of the time
            if random.random() < 0.05 and not fraud_df.empty:
                row = fraud_df.sample(1).iloc[0]
            else:
                row = normal_df.sample(1).iloc[0]
                
            payload = {
                "time_feature": float(row['Time']),
                "amount": float(row['Amount']),
                "v1": float(row['V1']), "v2": float(row['V2']), "v3": float(row['V3']), "v4": float(row['V4']),
                "v5": float(row['V5']), "v6": float(row['V6']), "v7": float(row['V7']), "v8": float(row['V8']),
                "v9": float(row['V9']), "v10": float(row['V10']), "v11": float(row['V11']), "v12": float(row['V12']),
                "v13": float(row['V13']), "v14": float(row['V14']), "v15": float(row['V15']), "v16": float(row['V16']),
                "v17": float(row['V17']), "v18": float(row['V18']), "v19": float(row['V19']), "v20": float(row['V20']),
                "v21": float(row['V21']), "v22": float(row['V22']), "v23": float(row['V23']), "v24": float(row['V24']),
                "v25": float(row['V25']), "v26": float(row['V26']), "v27": float(row['V27']), "v28": float(row['V28']),
                "true_class": int(row['Class'])
            }
            
            try:
                response = requests.post(API_URL, json=payload)
                if response.status_code == 200:
                    data = response.json()
                    status = "🚨 FLAGGED" if data['is_flagged'] else "✅ OK"
                    print(f"Sent tx: ${payload['amount']:.2f} | Score: {data['fraud_score']:.4f} | {status}")
                else:
                    print(f"API Error: {response.status_code} - {response.text}")
            except Exception as e:
                print(f"Connection error: {e}")
                
            # Wait for 0.5 to 2 seconds before sending the next one
            time.sleep(random.uniform(0.5, 2.0))
            
    except KeyboardInterrupt:
        print("\nSimulator stopped by user.")

if __name__ == "__main__":
    run_simulator()
