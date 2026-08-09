from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class TransactionBase(BaseModel):
    time_feature: float
    amount: float
    v1: float; v2: float; v3: float; v4: float
    v5: float; v6: float; v7: float; v8: float
    v9: float; v10: float; v11: float; v12: float
    v13: float; v14: float; v15: float; v16: float
    v17: float; v18: float; v19: float; v20: float
    v21: float; v22: float; v23: float; v24: float
    v25: float; v26: float; v27: float; v28: float
    true_class: Optional[int] = 0

class TransactionCreate(TransactionBase):
    pass

class TransactionResponse(TransactionBase):
    id: int
    timestamp: datetime
    fraud_score: Optional[float] = None
    is_flagged: bool

    class Config:
        orm_mode = True

class AlertResponse(BaseModel):
    id: int
    transaction_id: int
    timestamp: datetime
    fraud_score: float
    shap_explanation: str
    status: str
    
    class Config:
        orm_mode = True
