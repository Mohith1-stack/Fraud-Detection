import streamlit as st
import pandas as pd
import numpy as np
import joblib
import json
import os
import shap
import matplotlib.pyplot as plt
import time

st.set_page_config(page_title="Aegis AI - Fraud Detection", page_icon="🛡️", layout="wide")

# --- Model Loading ---
@st.cache_resource
def load_models():
    base_dir = os.path.dirname(__file__)
    model_dir = os.path.join(base_dir, "ml", "models")
    
    try:
        model = joblib.load(os.path.join(model_dir, "xgb_model.pkl"))
        scaler_time = joblib.load(os.path.join(model_dir, "scaler_time.pkl"))
        scaler_amount = joblib.load(os.path.join(model_dir, "scaler_amount.pkl"))
        explainer = joblib.load(os.path.join(model_dir, "shap_explainer.pkl"))
        
        with open(os.path.join(model_dir, "metadata.json"), "r") as f:
            meta = json.load(f)
            threshold = meta.get("optimal_threshold", 0.88)
            
        return model, scaler_time, scaler_amount, explainer, threshold
    except Exception as e:
        st.error(f"Error loading models: {e}. Please ensure models are generated in ml/models/")
        return None, None, None, None, 0.88

model, scaler_time, scaler_amount, shap_explainer, OPTIMAL_THRESHOLD = load_models()


# --- Session State ---
if 'transactions' not in st.session_state:
    st.session_state.transactions = []
if 'total_processed' not in st.session_state:
    st.session_state.total_processed = 0
if 'fraud_caught' not in st.session_state:
    st.session_state.fraud_caught = 0

# --- Helper Functions ---
def process_transaction(tx_data):
    # 1. Scale Time and Amount
    s_time = scaler_time.transform([[tx_data['Time']]])[0][0] if scaler_time else tx_data['Time']
    s_amount = scaler_amount.transform([[tx_data['Amount']]])[0][0] if scaler_amount else tx_data['Amount']
    
    # 2. Build feature vector exactly as model expects
    features = {"Time": s_time}
    for i in range(1, 29):
        features[f"V{i}"] = tx_data[f"V{i}"]
    features["Amount"] = s_amount
    
    df_features = pd.DataFrame([features])
    
    # 3. Predict
    fraud_score = 0.0
    if model:
        fraud_score = float(model.predict_proba(df_features)[:, 1][0])
        
    is_flagged = fraud_score >= OPTIMAL_THRESHOLD
    
    # 4. Generate SHAP explanation if flagged
    explanation = None
    shap_values_instance = None
    if is_flagged and shap_explainer:
        shap_values_instance = shap_explainer(df_features)
    
    # 5. Update state
    tx_record = {
        "id": st.session_state.total_processed + 1,
        "amount": tx_data["Amount"],
        "fraud_score": fraud_score,
        "is_flagged": is_flagged,
        "timestamp": pd.Timestamp.now().strftime("%Y-%m-%d %H:%M:%S")
    }
    
    st.session_state.transactions.insert(0, tx_record)
    st.session_state.total_processed += 1
    if is_flagged:
        st.session_state.fraud_caught += 1
        
    return tx_record, df_features, shap_values_instance


# --- UI Sidebar (Simulator) ---
st.sidebar.title("💳 Payment Simulator")
st.sidebar.markdown("Simulate incoming transactions to test the AI model in real-time.")

if st.sidebar.button("Simulate Normal Transaction", use_container_width=True):
    # Generate random safe-looking data
    tx_data = {"Time": np.random.uniform(0, 100000), "Amount": np.random.uniform(1, 500)}
    for i in range(1, 29):
        tx_data[f"V{i}"] = np.random.normal(0, 1) # Normal PCA features
    with st.spinner("Processing..."):
        process_transaction(tx_data)
        time.sleep(0.5)

if st.sidebar.button("🚨 Simulate Fraudulent Transaction", type="primary", use_container_width=True):
    # Generate random fraud-looking data (anomalous V features)
    tx_data = {"Time": np.random.uniform(0, 100000), "Amount": np.random.uniform(100, 5000)}
    for i in range(1, 29):
        tx_data[f"V{i}"] = np.random.normal(0, 5) if i in [4, 11, 14, 12, 17] else np.random.normal(0, 1)
    with st.spinner("Processing..."):
        process_transaction(tx_data)
        time.sleep(0.5)

st.sidebar.divider()
st.sidebar.markdown(f"**Current Threshold:** `{OPTIMAL_THRESHOLD}`")

if st.sidebar.button("Reset Dashboard"):
    st.session_state.transactions = []
    st.session_state.total_processed = 0
    st.session_state.fraud_caught = 0
    st.rerun()


# --- Main Dashboard UI ---
st.title("🛡️ Aegis AI Dashboard")
st.markdown("Real-time fraud detection monitoring stream.")

# KPIs
col1, col2, col3 = st.columns(3)
with col1:
    st.metric(label="Total Processed", value=st.session_state.total_processed)
with col2:
    st.metric(label="Fraud Intercepted", value=st.session_state.fraud_caught)
with col3:
    rate = (st.session_state.fraud_caught / st.session_state.total_processed * 100) if st.session_state.total_processed > 0 else 0
    st.metric(label="Current Fraud Rate", value=f"{rate:.2f}%")

st.divider()

# Main Content
col_feed, col_alert = st.columns([2, 1])

with col_feed:
    st.subheader("Live Transaction Feed")
    if len(st.session_state.transactions) > 0:
        df_display = pd.DataFrame(st.session_state.transactions)
        
        # Style the dataframe
        def highlight_fraud(row):
            if row.is_flagged:
                return ['background-color: rgba(255, 0, 0, 0.2)'] * len(row)
            return [''] * len(row)
            
        st.dataframe(
            df_display.style.apply(highlight_fraud, axis=1).format({'amount': "${:.2f}", 'fraud_score': "{:.4f}"}),
            use_container_width=True,
            hide_index=True
        )
    else:
        st.info("No transactions processed yet. Use the simulator in the sidebar.")

with col_alert:
    st.subheader("Critical Queue")
    flagged_txs = [t for t in st.session_state.transactions if t['is_flagged']]
    
    if len(flagged_txs) > 0:
        latest_fraud = flagged_txs[0]
        st.error(f"🚨 **Fraud Alert Detected!**\n\n**Amount:** ${latest_fraud['amount']:.2f}\n\n**Score:** {latest_fraud['fraud_score']:.4f}")
        
        st.markdown("**(SHAP Explanation would appear here in production)**")
        st.caption("SHAP waterfall plots can be generated using `shap.plots.waterfall` when processing specific transactions.")
            
    else:
        st.success("No critical alerts.")

