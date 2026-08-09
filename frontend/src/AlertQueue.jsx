import React from 'react';
import { format } from 'date-fns';
import { AlertTriangle, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AlertQueue = ({ alerts, onSelectAlert }) => {
  if (alerts.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-tertiary)' }}>
        No critical alerts at this time.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem', overflowY: 'auto', flex: 1, paddingRight: '0.5rem' }}>
      <AnimatePresence>
        {alerts.map((alert) => (
          <motion.div 
            key={alert.id} 
            className="alert-card" 
            onClick={() => onSelectAlert(alert)}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="alert-header">
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                <AlertTriangle size={16} color="var(--status-danger)" />
                TX ID: #{alert.transaction_id}
              </span>
              <span className="alert-score">Risk: {(alert.fraud_score * 100).toFixed(1)}%</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '1rem' }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>Detected At</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', fontWeight: 500 }}>
                  {format(new Date(alert.timestamp), 'HH:mm:ss')}
                </div>
              </div>
              
              <button style={{
                background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--text-primary)', 
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', fontWeight: 600,
                padding: '0.4rem 0.75rem', borderRadius: '6px', transition: 'all 0.2s ease'
              }}>
                Explain <ChevronRight size={14} />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default AlertQueue;
