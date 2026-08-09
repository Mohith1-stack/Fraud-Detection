import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, CreditCard, ShieldAlert, ShieldCheck, Loader2 } from 'lucide-react';

const API_BASE = 'http://localhost:8000';

const PaymentTerminal = ({ onClose, onTransactionComplete }) => {
  const [amount, setAmount] = useState('');
  const [isFraud, setIsFraud] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const generateFraudFeatures = () => {
    // Generate features typical of fraud (extreme negative/positive values in PCA space)
    return {
      v1: -4.5 + Math.random(), v2: 3.5 + Math.random(), v3: -5.0 + Math.random(), 
      v4: 4.0 + Math.random(), v5: -2.0 + Math.random(), v6: -1.5 + Math.random(),
      v7: -6.0 + Math.random(), v8: 3.0 + Math.random(), v9: -2.5 + Math.random(),
      v10: -6.5 + Math.random(), v11: 3.5 + Math.random(), v12: -7.0 + Math.random(),
      v13: Math.random(), v14: -7.5 + Math.random(), v15: Math.random(),
      v16: -5.5 + Math.random(), v17: -10.0 + Math.random(), v18: -4.0 + Math.random(),
      v19: 1.5 + Math.random(), v20: 0.5 + Math.random(), v21: 1.0 + Math.random(),
      v22: Math.random(), v23: Math.random(), v24: Math.random(), v25: Math.random(),
      v26: Math.random(), v27: 1.0 + Math.random(), v28: 0.5 + Math.random()
    };
  };

  const generateNormalFeatures = () => {
    // Generate features typical of normal transactions (centered around 0)
    const normal = {};
    for (let i = 1; i <= 28; i++) {
      normal[`v${i}`] = (Math.random() - 0.5) * 1.5; // Random values between -0.75 and 0.75
    }
    return normal;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    const amountFloat = parseFloat(amount) || Math.random() * 500;
    const features = isFraud ? generateFraudFeatures() : generateNormalFeatures();

    const payload = {
      time_feature: Date.now() % 172800, // random time in 2 days
      amount: amountFloat,
      ...features,
      true_class: isFraud ? 1 : 0
    };

    try {
      const res = await fetch(`${API_BASE}/transactions/live`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      setResult(data);
      if (onTransactionComplete) onTransactionComplete(data);
    } catch (error) {
      console.error("Error submitting transaction:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 100 }}>
      <motion.div 
        className="modal-content" 
        onClick={e => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        style={{ maxWidth: '500px' }}
      >
        <div className="modal-header">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CreditCard size={24} color="var(--accent-blue)" />
            Payment Terminal
          </h2>
          <button className="close-btn" onClick={onClose}><X size={24} /></button>
        </div>

        <div className="modal-body">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            <div>
              <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                Transaction Amount ($)
              </label>
              <input 
                type="number" 
                step="0.01" 
                placeholder="e.g. 150.00" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                style={{
                  width: '100%', padding: '0.75rem 1rem', borderRadius: '8px',
                  background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-glass)',
                  color: 'var(--text-primary)', fontSize: '1.1rem', fontFamily: 'inherit'
                }}
              />
            </div>

            <div style={{ padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', border: '1px solid var(--border-glass)' }}>
              <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '1rem', fontWeight: 500 }}>
                Transaction Behavior (Simulated PCA Features)
              </label>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div 
                  onClick={() => setIsFraud(false)}
                  style={{
                    padding: '1rem', borderRadius: '8px', cursor: 'pointer', textAlign: 'center',
                    background: !isFraud ? 'var(--status-ok-bg)' : 'transparent',
                    border: !isFraud ? '1px solid rgba(16, 185, 129, 0.5)' : '1px solid var(--border-glass)',
                    transition: 'all 0.2s'
                  }}
                >
                  <ShieldCheck size={24} color="var(--status-ok)" style={{ margin: '0 auto 0.5rem' }} />
                  <div style={{ color: !isFraud ? 'var(--status-ok)' : 'var(--text-tertiary)', fontWeight: 600 }}>Normal</div>
                </div>
                
                <div 
                  onClick={() => setIsFraud(true)}
                  style={{
                    padding: '1rem', borderRadius: '8px', cursor: 'pointer', textAlign: 'center',
                    background: isFraud ? 'var(--status-danger-bg)' : 'transparent',
                    border: isFraud ? '1px solid rgba(239, 68, 68, 0.5)' : '1px solid var(--border-glass)',
                    transition: 'all 0.2s'
                  }}
                >
                  <ShieldAlert size={24} color="var(--status-danger)" style={{ margin: '0 auto 0.5rem' }} />
                  <div style={{ color: isFraud ? 'var(--status-danger)' : 'var(--text-tertiary)', fontWeight: 600 }}>Fraud Attack</div>
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              style={{
                background: 'var(--accent-blue)', color: '#FFF', border: 'none',
                padding: '1rem', borderRadius: '8px', fontSize: '1.1rem', fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem',
                opacity: loading ? 0.7 : 1, transition: 'all 0.2s'
              }}
            >
              {loading ? <Loader2 className="spinner" size={20} /> : 'Process Payment'}
            </button>
          </form>

          {/* Result Area */}
          {result && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              style={{
                marginTop: '1.5rem', padding: '1.5rem', borderRadius: '8px', textAlign: 'center',
                background: result.is_flagged ? 'var(--status-danger-bg)' : 'var(--status-ok-bg)',
                border: result.is_flagged ? '1px solid rgba(239, 68, 68, 0.5)' : '1px solid rgba(16, 185, 129, 0.5)'
              }}
            >
              {result.is_flagged ? (
                <>
                  <ShieldAlert size={32} color="var(--status-danger)" style={{ margin: '0 auto 0.5rem' }} />
                  <h3 style={{ color: 'var(--status-danger)', marginBottom: '0.25rem' }}>Transaction Blocked!</h3>
                  <p style={{ color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                    Risk Score: {(result.fraud_score * 100).toFixed(1)}%. <br/>
                    An alert has been sent to the dashboard.
                  </p>
                </>
              ) : (
                <>
                  <ShieldCheck size={32} color="var(--status-ok)" style={{ margin: '0 auto 0.5rem' }} />
                  <h3 style={{ color: 'var(--status-ok)', marginBottom: '0.25rem' }}>Payment Approved</h3>
                  <p style={{ color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                    Risk Score: {(result.fraud_score * 100).toFixed(1)}%. This transaction looks safe.
                  </p>
                </>
              )}
            </motion.div>
          )}

        </div>
      </motion.div>
    </div>
  );
};

export default PaymentTerminal;
