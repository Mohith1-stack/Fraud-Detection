import React, { useState, useEffect } from 'react';
import LiveFeed from './LiveFeed';
import AlertQueue from './AlertQueue';
import ShapModal from './ShapModal';
import { Activity, LayoutDashboard, Shield, Settings, Bell, Search, Zap, AlertTriangle, ShieldCheck, TerminalSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import PaymentTerminal from './PaymentTerminal';
import Login from './Login';
import './index.css';

const API_BASE = 'http://localhost:8000';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [metrics, setMetrics] = useState({ total_processed: 0, fraud_caught: 0, fraud_rate: 0, active_alerts: 0 });
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showTerminal, setShowTerminal] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const fetchData = async () => {
    try {
      const [txRes, alertRes, metricsRes] = await Promise.all([
        fetch(`${API_BASE}/transactions?limit=20`),
        fetch(`${API_BASE}/alerts?limit=10`),
        fetch(`${API_BASE}/metrics`)
      ]);
      if (txRes.ok) setTransactions(await txRes.json());
      if (alertRes.ok) setAlerts(await alertRes.json());
      if (metricsRes.ok) setMetrics(await metricsRes.json());
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchData();
    const interval = setInterval(fetchData, 1000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <Shield size={32} color="var(--accent-cyan)" />
          <h2>Aegis AI</h2>
        </div>
        <nav className="sidebar-nav">
          <button className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
            <LayoutDashboard size={20} /> Dashboard
          </button>
          <button className={`nav-btn ${activeTab === 'transactions' ? 'active' : ''}`} onClick={() => setActiveTab('transactions')}>
            <Activity size={20} /> Transactions
          </button>
          <button className={`nav-btn ${activeTab === 'alerts' ? 'active' : ''}`} onClick={() => setActiveTab('alerts')}>
            <AlertTriangle size={20} /> Alerts
          </button>
          <button className={`nav-btn ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>
            <Settings size={20} /> Settings
          </button>
        </nav>
        <div style={{ marginTop: 'auto' }}>
          <button 
            onClick={() => setShowTerminal(true)}
            style={{
              width: '100%', padding: '1rem', background: 'var(--accent-blue)', color: '#FFF',
              border: 'none', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
              fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(59,130,246,0.3)'
            }}
          >
            <TerminalSquare size={18} />
            Simulate Payment
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        {/* Top Navbar */}
        <header className="top-navbar">
          <div className="search-bar">
            <Search size={18} color="var(--text-tertiary)" />
            <input type="text" placeholder="Search transactions, IP, User ID..." />
          </div>
          <div className="nav-actions">
            <div className="live-indicator">
              <div className="live-dot"></div> Live Stream
            </div>
            <button className="icon-btn" onClick={() => setActiveTab('alerts')}>
              <Bell size={20} />
              {metrics.active_alerts > 0 && <span className="notification-badge">{metrics.active_alerts}</span>}
            </button>
            <div className="user-profile" style={{ position: 'relative' }}>
              <div className="avatar" onClick={() => setShowProfileMenu(!showProfileMenu)}>A</div>
              
              <AnimatePresence>
                {showProfileMenu && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                    style={{
                      position: 'absolute', top: '50px', right: '0', background: 'var(--bg-panel)',
                      border: '1px solid var(--border-glass)', borderRadius: '8px', padding: '0.5rem',
                      width: '180px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', zIndex: 100
                    }}
                  >
                    <div style={{ padding: '0.5rem', borderBottom: '1px solid var(--border-glass)', marginBottom: '0.5rem' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Admin User</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>admin@aegis.ai</div>
                    </div>
                    <button className="nav-btn" style={{ width: '100%', marginBottom: '0.25rem' }} onClick={() => { setActiveTab('settings'); setShowProfileMenu(false); }}>
                      Settings
                    </button>
                    <button className="nav-btn" style={{ width: '100%', color: 'var(--status-danger)' }} onClick={() => { setIsAuthenticated(false); setShowProfileMenu(false); }}>
                      Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* View Routing */}
        {activeTab === 'dashboard' && (
          <div className="dashboard-content">
            <div className="kpi-grid">
              <motion.div className="kpi-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                <div className="kpi-header">
                  <h3>Total Processed</h3>
                  <Zap size={20} color="var(--accent-blue)" />
                </div>
                <div className="kpi-value">{metrics.total_processed.toLocaleString()}</div>
              </motion.div>
              
              <motion.div className="kpi-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
                <div className="kpi-header">
                  <h3>Fraud Intercepted</h3>
                  <ShieldCheck size={20} color="var(--status-ok)" />
                </div>
                <div className="kpi-value">{metrics.fraud_caught.toLocaleString()}</div>
              </motion.div>
              
              <motion.div className="kpi-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
                <div className="kpi-header">
                  <h3>Current Fraud Rate</h3>
                  <Activity size={20} color="var(--accent-purple)" />
                </div>
                <div className="kpi-value">{metrics.fraud_rate.toFixed(2)}%</div>
              </motion.div>
            </div>

            <div className="dashboard-grid">
              <motion.div className="glass-panel feed-panel" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.3 }}>
                <div className="panel-header">
                  <h2>Real-Time Feed</h2>
                </div>
                <LiveFeed transactions={transactions} />
              </motion.div>

              <motion.div className="glass-panel queue-panel" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.4 }}>
                <div className="panel-header">
                  <h2 style={{ color: 'var(--status-danger)' }}>Critical Queue</h2>
                </div>
                <AlertQueue alerts={alerts} onSelectAlert={setSelectedAlert} />
              </motion.div>
            </div>
          </div>
        )}

        {activeTab === 'transactions' && (
          <div className="dashboard-content">
            <motion.div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '800px' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="panel-header">
                <h2>All Historical Transactions</h2>
              </div>
              <LiveFeed transactions={transactions} />
            </motion.div>
          </div>
        )}

        {activeTab === 'alerts' && (
          <div className="dashboard-content">
            <motion.div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '800px' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="panel-header">
                <h2 style={{ color: 'var(--status-danger)' }}>All Alerts History</h2>
              </div>
              <AlertQueue alerts={alerts} onSelectAlert={setSelectedAlert} />
            </motion.div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="dashboard-content">
            <motion.div className="glass-panel" style={{ padding: '2rem' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h2>Model Settings</h2>
              <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>Cost-sensitive threshold tuning is active.</p>
              
              <div style={{ marginTop: '2rem' }}>
                <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Current Optimal Threshold</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <input type="range" min="0" max="100" value="88" readOnly style={{ width: '300px' }} />
                  <span style={{ fontWeight: 'bold' }}>0.88</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </main>

      {/* SHAP Explanation Modal */}
      <AnimatePresence>
        {selectedAlert && (
          <ShapModal alert={selectedAlert} onClose={() => setSelectedAlert(null)} />
        )}
        {showTerminal && (
          <PaymentTerminal onClose={() => setShowTerminal(false)} onTransactionComplete={fetchData} />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
