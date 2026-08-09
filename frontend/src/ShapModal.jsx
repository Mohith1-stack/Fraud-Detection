import React from 'react';
import { X, TrendingUp, TrendingDown, Target } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const ShapModal = ({ alert, onClose }) => {
  let explanation = { base_value: 0, features: [] };
  try {
    explanation = JSON.parse(alert.shap_explanation);
  } catch (e) {
    console.error("Failed to parse SHAP:", e);
  }

  // Take top 8 most impactful features for the chart
  const topFeatures = explanation.features.slice(0, 8).map(f => ({
    name: f.name,
    contribution: f.contribution,
    value: f.value,
    isFraudDriver: f.contribution > 0
  }));

  // Recharts needs positive and negative values.
  // We can just use the raw contribution.
  
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 style={{ color: 'var(--text-primary)', marginBottom: '0.25rem' }}>AI Decision Explainability</h2>
            <p style={{ color: 'var(--text-tertiary)', fontSize: '0.9rem' }}>
              Transaction #{alert.transaction_id} | Risk Score: {(alert.fraud_score * 100).toFixed(1)}%
            </p>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>
        
        <div className="modal-body">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
            <div style={{ background: 'var(--bg-panel)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--status-danger)', marginBottom: '1rem', fontWeight: 600 }}>
                <TrendingUp size={20} />
                Top Drivers Towards Fraud
              </div>
              {explanation.features.filter(f => f.contribution > 0).slice(0, 4).map(f => (
                <div key={f.name} className="feature-row">
                  <div className="feature-name">{f.name}</div>
                  <div className="feature-bar-container">
                    <div className="feature-bar positive" style={{ width: `${Math.min(100, (f.contribution / 2) * 100)}%` }}></div>
                  </div>
                  <div className="feature-val" style={{ color: 'var(--status-danger)' }}>+{f.contribution.toFixed(3)}</div>
                </div>
              ))}
            </div>

            <div style={{ background: 'var(--bg-panel)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--status-ok)', marginBottom: '1rem', fontWeight: 600 }}>
                <TrendingDown size={20} />
                Mitigating Factors
              </div>
              {explanation.features.filter(f => f.contribution < 0).slice(0, 4).map(f => (
                <div key={f.name} className="feature-row">
                  <div className="feature-name">{f.name}</div>
                  <div className="feature-bar-container">
                    <div className="feature-bar negative" style={{ width: `${Math.min(100, Math.abs(f.contribution / 2) * 100)}%` }}></div>
                  </div>
                  <div className="feature-val" style={{ color: 'var(--status-ok)' }}>{f.contribution.toFixed(3)}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
              <Target size={18} />
              SHAP Impact Chart
            </h3>
            <div style={{ height: '300px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topFeatures} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <XAxis type="number" stroke="var(--text-tertiary)" />
                  <YAxis dataKey="name" type="category" stroke="var(--text-secondary)" width={80} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.8)', 
                      backdropFilter: 'blur(12px)',
                      WebkitBackdropFilter: 'blur(12px)',
                      border: '1px solid rgba(255, 255, 255, 0.8)', 
                      borderRadius: '12px', 
                      color: '#000000',
                      fontWeight: '600',
                      boxShadow: '0 8px 32px rgba(255, 255, 255, 0.1), 0 4px 12px rgba(0, 0, 0, 0.2)'
                    }}
                    itemStyle={{ color: '#000000' }}
                    formatter={(value, name, props) => {
                      return [value.toFixed(4), "Impact on Score"];
                    }}
                  />
                  <Bar dataKey="contribution" radius={[0, 4, 4, 0]}>
                    {topFeatures.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.contribution > 0 ? 'var(--status-danger)' : 'var(--status-ok)'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default ShapModal;
