import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import RobustScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, roc_auc_score, confusion_matrix
from imblearn.over_sampling import SMOTE
import joblib
import os

def main():
    print("Loading dataset...")
    df = pd.read_csv("creditcard.csv")
    
    print(f"Dataset shape: {df.shape}")
    print(f"Class distribution:\n{df['Class'].value_counts(normalize=True)}")
    
    # The ULB dataset has 'Time' and 'Amount' unscaled. V1-V28 are PCA transformed.
    # RobustScaler is less prone to outliers.
    print("Scaling 'Time' and 'Amount'...")
    scaler_time = RobustScaler()
    scaler_amount = RobustScaler()
    
    df['scaled_time'] = scaler_time.fit_transform(df['Time'].values.reshape(-1, 1))
    df['scaled_amount'] = scaler_amount.fit_transform(df['Amount'].values.reshape(-1, 1))
    
    df.drop(['Time', 'Amount'], axis=1, inplace=True)
    
    # Reorder columns for convenience
    scaled_time = df['scaled_time']
    scaled_amount = df['scaled_amount']
    df.drop(['scaled_time', 'scaled_amount'], axis=1, inplace=True)
    df.insert(0, 'scaled_time', scaled_time)
    df.insert(1, 'scaled_amount', scaled_amount)
    
    # Split Data
    X = df.drop('Class', axis=1)
    y = df['Class']
    
    print("Splitting data into train and test sets...")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    # Handle Class Imbalance using SMOTE
    print("Applying SMOTE to training data...")
    smote = SMOTE(sampling_strategy='minority', random_state=42)
    X_train_sm, y_train_sm = smote.fit_resample(X_train, y_train)
    
    print(f"Train data shape after SMOTE: {X_train_sm.shape}")
    
    # Train Baseline Logistic Regression
    print("Training Logistic Regression model...")
    model = LogisticRegression(max_iter=1000)
    model.fit(X_train_sm, y_train_sm)
    
    # Evaluate
    print("Evaluating model...")
    y_pred = model.predict(X_test)
    y_pred_prob = model.predict_proba(X_test)[:, 1]
    
    print("\n--- Classification Report ---")
    print(classification_report(y_test, y_pred))
    
    print("\n--- Confusion Matrix ---")
    print(confusion_matrix(y_test, y_pred))
    
    auc = roc_auc_score(y_test, y_pred_prob)
    print(f"\nROC AUC Score: {auc:.4f}")
    
    # Save the model and scalers
    os.makedirs("models", exist_ok=True)
    joblib.dump(model, "models/baseline_logreg.pkl")
    joblib.dump(scaler_time, "models/scaler_time.pkl")
    joblib.dump(scaler_amount, "models/scaler_amount.pkl")
    
    print("\nModel and scalers saved to 'models/' directory.")

if __name__ == "__main__":
    main()
