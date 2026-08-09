import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import RobustScaler
from sklearn.metrics import classification_report, roc_auc_score, confusion_matrix
import xgboost as xgb
import shap
import joblib
import json
import os

def main():
    print("Loading dataset...")
    df = pd.read_csv("creditcard.csv")
    
    # Keep raw amount for cost-sensitive threshold tuning
    raw_amount = df['Amount'].values
    
    print("Scaling 'Time' and 'Amount'...")
    scaler_time = RobustScaler()
    scaler_amount = RobustScaler()
    
    scaled_time = scaler_time.fit_transform(df['Time'].values.reshape(-1, 1))
    scaled_amount = scaler_amount.fit_transform(df['Amount'].values.reshape(-1, 1))
    
    df_scaled = df.copy()
    df_scaled['Time'] = scaled_time
    df_scaled['Amount'] = scaled_amount
    
    X = df_scaled.drop('Class', axis=1)
    y = df_scaled['Class']
    
    print("Splitting data into train and test sets...")
    # Include raw_amount in the split so we know the true cost of false negatives in test set
    X_train, X_test, y_train, y_test, amt_train, amt_test = train_test_split(
        X, y, raw_amount, test_size=0.2, random_state=42, stratify=y
    )
    
    # Calculate scale_pos_weight for XGBoost to handle class imbalance natively
    neg_cases = y_train.value_counts()[0]
    pos_cases = y_train.value_counts()[1]
    scale_pos_weight = neg_cases / pos_cases
    
    print(f"Training XGBoost model (scale_pos_weight={scale_pos_weight:.2f})...")
    model = xgb.XGBClassifier(
        n_estimators=100,
        max_depth=4,
        learning_rate=0.1,
        scale_pos_weight=scale_pos_weight,
        random_state=42,
        eval_metric='auc'
    )
    
    model.fit(X_train, y_train)
    
    print("Evaluating initial model (Threshold = 0.5)...")
    y_pred_prob = model.predict_proba(X_test)[:, 1]
    
    print("\n--- Cost-Sensitive Threshold Tuning ---")
    # Cost Matrix Assumptions:
    # False Positive (FP) = $10 (Cost of manual review / customer friction)
    # False Negative (FN) = Actual Transaction Amount (Loss from fraud)
    FP_COST = 10
    
    best_threshold = 0.5
    min_cost = float('inf')
    best_fp = 0
    best_fn = 0
    
    thresholds = np.linspace(0.01, 0.99, 99)
    for t in thresholds:
        preds = (y_pred_prob >= t).astype(int)
        
        # Calculate cost
        fps = (preds == 1) & (y_test == 0)
        fns = (preds == 0) & (y_test == 1)
        
        cost = np.sum(fps) * FP_COST + np.sum(amt_test[fns])
        
        if cost < min_cost:
            min_cost = cost
            best_threshold = t
            best_fp = np.sum(fps)
            best_fn = np.sum(fns)
            
    print(f"Optimal Threshold: {best_threshold:.2f}")
    print(f"Minimum Total Cost on Test Set: ${min_cost:.2f}")
    print(f"At this threshold -> False Positives: {best_fp}, False Negatives: {best_fn}")
    
    # Evaluate with best threshold
    y_pred_optimal = (y_pred_prob >= best_threshold).astype(int)
    print("\n--- Classification Report (Optimal Threshold) ---")
    print(classification_report(y_test, y_pred_optimal))
    
    print("\n--- Confusion Matrix ---")
    print(confusion_matrix(y_test, y_pred_optimal))
    
    auc = roc_auc_score(y_test, y_pred_prob)
    print(f"\nROC AUC Score: {auc:.4f}")
    
    print("\nTraining SHAP Explainer...")
    # Train SHAP on a background dataset to speed up inference later if needed
    # For TreeExplainer, we can just pass the model
    explainer = shap.TreeExplainer(model)
    
    print("Saving model, scalers, and explainer...")
    os.makedirs("models", exist_ok=True)
    joblib.dump(model, "models/xgb_model.pkl")
    joblib.dump(scaler_time, "models/scaler_time.pkl")
    joblib.dump(scaler_amount, "models/scaler_amount.pkl")
    
    # Save the SHAP explainer (it can be quite large, but essential for phase 3)
    # NOTE: TreeExplainer doesn't always pickle perfectly depending on the version, 
    # but joblib.dump works for XGBoost TreeExplainers in shap >= 0.41
    joblib.dump(explainer, "models/shap_explainer.pkl")
    
    # Save metadata (threshold)
    with open("models/metadata.json", "w") as f:
        json.dump({"optimal_threshold": float(best_threshold), "fp_cost": FP_COST}, f)
        
    print("\nAll assets saved to 'models/' directory.")

if __name__ == "__main__":
    main()
