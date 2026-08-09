from sqlalchemy import Column, Integer, Float, String, Boolean, DateTime
from database import Base
from datetime import datetime, timezone

class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    time_feature = Column(Float)  # Original 'Time' feature
    amount = Column(Float)
    
    # Store all PCA features as a JSON string or individual columns.
    # For a dashboard, individual columns might be easier, but there are 28 of them.
    # We will use individual columns for easier querying if needed, or just 1 JSON column.
    # Let's use individual columns for V1-V28
    v1 = Column(Float); v2 = Column(Float); v3 = Column(Float); v4 = Column(Float)
    v5 = Column(Float); v6 = Column(Float); v7 = Column(Float); v8 = Column(Float)
    v9 = Column(Float); v10 = Column(Float); v11 = Column(Float); v12 = Column(Float)
    v13 = Column(Float); v14 = Column(Float); v15 = Column(Float); v16 = Column(Float)
    v17 = Column(Float); v18 = Column(Float); v19 = Column(Float); v20 = Column(Float)
    v21 = Column(Float); v22 = Column(Float); v23 = Column(Float); v24 = Column(Float)
    v25 = Column(Float); v26 = Column(Float); v27 = Column(Float); v28 = Column(Float)

    # ML Output
    fraud_score = Column(Float, nullable=True)
    is_flagged = Column(Boolean, default=False)
    
    # True label (for simulation evaluation)
    true_class = Column(Integer, default=0)

class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    transaction_id = Column(Integer, index=True)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    fraud_score = Column(Float)
    shap_explanation = Column(String)  # Stored as JSON string
    status = Column(String, default="pending")  # pending, false_positive, true_positive
