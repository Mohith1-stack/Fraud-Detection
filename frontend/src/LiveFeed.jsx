import React from 'react';
import { format } from 'date-fns';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const LiveFeed = ({ transactions }) => {
  return (
    <div className="tx-table-wrapper">
      <table className="tx-table">
        <thead>
          <tr>
            <th>Time</th>
            <th>Amount</th>
            <th>V1 (Scaled)</th>
            <th>V2 (Scaled)</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <AnimatePresence>
            {transactions.map((tx) => (
              <motion.tr 
                key={tx.id}
                initial={{ opacity: 0, x: -20, backgroundColor: 'rgba(255,255,255,0.05)' }}
                animate={{ opacity: 1, x: 0, backgroundColor: 'transparent' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <td style={{ color: 'var(--text-secondary)' }}>
                  {format(new Date(tx.timestamp), 'HH:mm:ss.SSS')}
                </td>
                <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  ${tx.amount.toFixed(2)}
                </td>
                <td>{tx.v1.toFixed(3)}</td>
                <td>{tx.v2.toFixed(3)}</td>
                <td>
                  {tx.is_flagged ? (
                    <span className="status-badge badge-danger">
                      <ShieldAlert size={14} /> FLAGGED
                    </span>
                  ) : (
                    <span className="status-badge badge-ok">
                      <ShieldCheck size={14} /> OK
                    </span>
                  )}
                </td>
              </motion.tr>
            ))}
          </AnimatePresence>
          {transactions.length === 0 && (
            <tr>
              <td colSpan="5" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-tertiary)' }}>
                Waiting for incoming transactions...
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default LiveFeed;
