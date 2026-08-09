from fastapi import FastAPI, Depends, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import os
import joblib
import pandas as pd
import json
import xgboost as xgb
import shap

import models
import schemas
from database import engine, get_db, Base

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Fraud Detection API")

# Allow CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load ML Models
MODEL_DIR = os.getenv("MODEL_DIR", "../ml/models")
print("Loading ML models...")
try:
    model = joblib.load(os.path.join(MODEL_DIR, "xgb_model.pkl"))
    scaler_time = joblib.load(os.path.join(MODEL_DIR, "scaler_time.pkl"))
    scaler_amount = joblib.load(os.path.join(MODEL_DIR, "scaler_amount.pkl"))
    shap_explainer = joblib.load(os.path.join(MODEL_DIR, "shap_explainer.pkl"))
    with open(os.path.join(MODEL_DIR, "metadata.json"), "r") as f:
        meta = json.load(f)
        OPTIMAL_THRESHOLD = meta.get("optimal_threshold", 0.88)
except Exception as e:
    print(f"Warning: Failed to load models. {e}")
    model, scaler_time, scaler_amount, shap_explainer, OPTIMAL_THRESHOLD = None, None, None, None, 0.5


def explain_prediction(transaction_df):
    """Generate SHAP explanation for a single transaction dataframe"""
    if shap_explainer is None:
        return "{}"
    shap_values = shap_explainer(transaction_df)
    # Extract the base value and values for the first (and only) instance
    # shap_values.values shape is (1, num_features)
    feature_names = transaction_df.columns.tolist()
    explanation = {
        "base_value": float(shap_values.base_values[0]),
        "features": []
    }
    for i, name in enumerate(feature_names):
        explanation["features"].append({
            "name": name,
            "value": float(transaction_df.iloc[0, i]),
            "contribution": float(shap_values.values[0][i])
        })
    # Sort by absolute contribution to find the top drivers
    explanation["features"].sort(key=lambda x: abs(x["contribution"]), reverse=True)
    return json.dumps(explanation)


@app.post("/transactions/live", response_model=schemas.TransactionResponse)
def receive_transaction(tx: schemas.TransactionCreate, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    # 1. Scale Time and Amount
    s_time = scaler_time.transform([[tx.time_feature]])[0][0] if scaler_time else tx.time_feature
    s_amount = scaler_amount.transform([[tx.amount]])[0][0] if scaler_amount else tx.amount
    
    # 2. Build feature vector (order must match training)
    # 2. Build feature vector (order must match training exactly: Time, V1...V28, Amount)
    features = {
        "Time": s_time,
        "V1": tx.v1, "V2": tx.v2, "V3": tx.v3, "V4": tx.v4,
        "V5": tx.v5, "V6": tx.v6, "V7": tx.v7, "V8": tx.v8,
        "V9": tx.v9, "V10": tx.v10, "V11": tx.v11, "V12": tx.v12,
        "V13": tx.v13, "V14": tx.v14, "V15": tx.v15, "V16": tx.v16,
        "V17": tx.v17, "V18": tx.v18, "V19": tx.v19, "V20": tx.v20,
        "V21": tx.v21, "V22": tx.v22, "V23": tx.v23, "V24": tx.v24,
        "V25": tx.v25, "V26": tx.v26, "V27": tx.v27, "V28": tx.v28,
        "Amount": s_amount
    }
    df_features = pd.DataFrame([features])
    
    # 3. Predict Fraud Score
    fraud_score = 0.0
    if model:
        fraud_score = float(model.predict_proba(df_features)[:, 1][0])
        
    is_flagged = fraud_score >= OPTIMAL_THRESHOLD
    
    # 4. Save to Database
    db_tx = models.Transaction(
        time_feature=tx.time_feature,
        amount=tx.amount,
        v1=tx.v1, v2=tx.v2, v3=tx.v3, v4=tx.v4, v5=tx.v5, v6=tx.v6, v7=tx.v7, v8=tx.v8,
        v9=tx.v9, v10=tx.v10, v11=tx.v11, v12=tx.v12, v13=tx.v13, v14=tx.v14, v15=tx.v15, v16=tx.v16,
        v17=tx.v17, v18=tx.v18, v19=tx.v19, v20=tx.v20, v21=tx.v21, v22=tx.v22, v23=tx.v23, v24=tx.v24,
        v25=tx.v25, v26=tx.v26, v27=tx.v27, v28=tx.v28,
        true_class=tx.true_class,
        fraud_score=fraud_score,
        is_flagged=is_flagged
    )
    db.add(db_tx)
    db.commit()
    db.refresh(db_tx)
    
    # 5. If flagged, generate SHAP explanation in background and create an alert
    if is_flagged:
        explanation = explain_prediction(df_features)
        alert = models.Alert(
            transaction_id=db_tx.id,
            fraud_score=fraud_score,
            shap_explanation=explanation
        )
        db.add(alert)
        db.commit()
        
    return db_tx


@app.get("/transactions", response_model=List[schemas.TransactionResponse])
def get_transactions(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    # Get latest transactions
    return db.query(models.Transaction).order_by(models.Transaction.timestamp.desc()).offset(skip).limit(limit).all()


@app.get("/alerts", response_model=List[schemas.AlertResponse])
def get_alerts(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    # Get highest fraud score alerts first
    return db.query(models.Alert).order_by(models.Alert.fraud_score.desc()).offset(skip).limit(limit).all()

@app.post("/alerts/{alert_id}/resolve")
def resolve_alert(alert_id: int, status: str, db: Session = Depends(get_db)):
    alert = db.query(models.Alert).filter(models.Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.status = status
    db.commit()
    return {"status": "success"}

@app.get("/metrics")
def get_metrics(db: Session = Depends(get_db)):
    total_tx = db.query(models.Transaction).count()
    flagged_tx = db.query(models.Transaction).filter(models.Transaction.is_flagged == True).count()
    fraud_rate = (flagged_tx / total_tx * 100) if total_tx > 0 else 0.0
    active_alerts = db.query(models.Alert).filter(models.Alert.status == "pending").count()
    
    return {
        "total_processed": total_tx,
        "fraud_caught": flagged_tx,
        "fraud_rate": fraud_rate,
        "active_alerts": active_alerts
    }

@app.delete("/reset")
def reset_database(db: Session = Depends(get_db)):
    """Utility endpoint to clear DB for simulator restarts."""
    db.query(models.Alert).delete()
    db.query(models.Transaction).delete()
    db.commit()
    return {"status": "cleared"}
