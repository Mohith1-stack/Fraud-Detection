import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Mail, Lock, ArrowRight, Loader2, Activity, ShieldCheck, Zap, User, ArrowLeft } from 'lucide-react';

const Login = ({ onLogin }) => {
  const [view, setView] = useState('login'); // 'login', 'signup', 'forgot'
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [registeredUsers, setRegisteredUsers] = useState([
    { email: 'admin@aegis.ai', password: 'admin' },
    { email: 'Mohith Dande', password: 'admin' }
  ]);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    setTimeout(() => {
      const user = registeredUsers.find(u => (u.email.toLowerCase() === email.toLowerCase()) && u.password === password);
      if (user) {
        onLogin();
      } else {
        setError('Invalid credentials. Please check your email and password.');
        setLoading(false);
      }
    }, 1000);
  };

  const handleSignupSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    setTimeout(() => {
      setLoading(false);
      const userExists = registeredUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (userExists) {
        setError('Account already exists with this email.');
        return;
      }
      setRegisteredUsers([...registeredUsers, { email, password }]);
      setSuccess('Account created successfully! Please sign in.');
      setView('login');
      setPassword('');
    }, 1500);
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    setTimeout(() => {
      setLoading(false);
      setSuccess(`Password reset link sent to ${email}`);
      setView('login');
      setPassword('');
    }, 1000);
  };

  return (
    <div style={{
      minHeight: '100vh',
      width: '100vw',
      display: 'flex',
      background: 'var(--bg-dark)',
      overflow: 'hidden'
    }}>
      
      {/* LEFT SIDE: Brand & Animation */}
      <div style={{
        flex: 1,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '4rem',
        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(10, 13, 20, 1) 100%)',
        borderRight: '1px solid var(--border-glass)',
        overflow: 'hidden'
      }}>
        {/* Decorative Orbs */}
        <div style={{ position: 'absolute', top: '10%', left: '20%', width: '400px', height: '400px', background: 'var(--accent-blue)', borderRadius: '50%', filter: 'blur(150px)', opacity: 0.15 }} />
        <div style={{ position: 'absolute', bottom: '10%', right: '10%', width: '300px', height: '300px', background: 'var(--accent-purple)', borderRadius: '50%', filter: 'blur(120px)', opacity: 0.15 }} />
        
        {/* Animated Grid Background */}
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.2,
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          zIndex: 0
        }} />

        <div style={{ position: 'relative', zIndex: 1, maxWidth: '600px' }}>
          <motion.div 
            initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
            style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}
          >
            <div style={{ 
              display: 'flex', alignItems: 'center', justifyContent: 'center', 
              width: '60px', height: '60px', borderRadius: '16px', 
              background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(139, 92, 246, 0.2))', 
              border: '1px solid rgba(59, 130, 246, 0.4)',
              boxShadow: '0 0 30px rgba(59, 130, 246, 0.3)'
            }}>
              <Shield size={32} color="var(--accent-cyan)" />
            </div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-1px', color: '#FFF' }}>Aegis AI</h1>
          </motion.div>
          
          <motion.h2 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            style={{ fontSize: '3rem', fontWeight: 700, lineHeight: 1.1, color: '#FFF', marginBottom: '1.5rem' }}
          >
            Stop fraud before it happens.
          </motion.h2>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
            style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '4rem', maxWidth: '480px' }}
          >
            Enterprise-grade machine learning platform for real-time transaction monitoring, anomaly detection, and automated threat mitigation.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.5 }}
            style={{ display: 'flex', gap: '2rem' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ padding: '0.5rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '8px', color: 'var(--status-ok)' }}><Zap size={20} /></div>
              <div>
                <div style={{ color: '#FFF', fontWeight: 600 }}>&lt; 50ms</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>Latency</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ padding: '0.5rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '8px', color: 'var(--accent-blue)' }}><Activity size={20} /></div>
              <div>
                <div style={{ color: '#FFF', fontWeight: 600 }}>28 PCA</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>Features</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ padding: '0.5rem', background: 'rgba(139, 92, 246, 0.1)', borderRadius: '8px', color: 'var(--accent-purple)' }}><ShieldCheck size={20} /></div>
              <div>
                <div style={{ color: '#FFF', fontWeight: 600 }}>XGBoost</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>Core Model</div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* RIGHT SIDE: Dynamic Forms */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-dark)',
        position: 'relative'
      }}>
        
        {/* Subtle ambient light behind form */}
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '300px', height: '300px', background: 'var(--accent-blue)', borderRadius: '50%', filter: 'blur(200px)', opacity: 0.1 }} />

        <div style={{ width: '100%', maxWidth: '440px', position: 'relative', zIndex: 10 }}>
          <AnimatePresence mode="wait">
            
            {/* LOGIN VIEW */}
            {view === 'login' && (
              <motion.div 
                key="login"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}
                style={{
                  background: 'var(--bg-panel)', backdropFilter: 'blur(20px)', border: '1px solid var(--border-glass)',
                  borderRadius: '16px', padding: '3rem', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                }}
              >
                <div style={{ marginBottom: '2.5rem' }}>
                  <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem', letterSpacing: '-0.5px' }}>
                    Welcome back
                  </h2>
                  <p style={{ color: 'var(--text-tertiary)', fontSize: '0.95rem' }}>
                    Sign in to your dashboard to continue.
                  </p>
                </div>

                <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {error && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: '0.75rem', background: 'var(--status-danger-bg)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', color: 'var(--status-danger)', fontSize: '0.85rem', textAlign: 'center' }}>
                      {error}
                    </motion.div>
                  )}
                  {success && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: '0.75rem', background: 'var(--status-ok-bg)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '8px', color: 'var(--status-ok)', fontSize: '0.85rem', textAlign: 'center' }}>
                      {success}
                    </motion.div>
                  )}

                  <div>
                    <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.5rem' }}>Email Address</label>
                    <div style={{ position: 'relative' }}>
                      <Mail size={18} color="var(--text-tertiary)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                      <input 
                        type="text" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@aegis.ai" required
                        style={{
                          width: '100%', padding: '0.75rem 1rem 0.75rem 2.75rem', borderRadius: '8px',
                          background: 'rgba(0, 0, 0, 0.2)', border: '1px solid var(--border-glass)',
                          color: 'var(--text-primary)', fontSize: '0.95rem', fontFamily: 'inherit',
                          outline: 'none', transition: 'border-color 0.2s'
                        }}
                        onFocus={(e) => e.target.style.borderColor = 'var(--accent-blue)'} onBlur={(e) => e.target.style.borderColor = 'var(--border-glass)'}
                      />
                    </div>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <label style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>Password</label>
                      <button type="button" onClick={() => { setView('forgot'); setError(''); setSuccess(''); }} style={{ background: 'none', border: 'none', color: 'var(--accent-blue)', fontSize: '0.8rem', cursor: 'pointer' }}>Forgot password?</button>
                    </div>
                    <div style={{ position: 'relative' }}>
                      <Lock size={18} color="var(--text-tertiary)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                      <input 
                        type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required
                        style={{
                          width: '100%', padding: '0.75rem 1rem 0.75rem 2.75rem', borderRadius: '8px',
                          background: 'rgba(0, 0, 0, 0.2)', border: '1px solid var(--border-glass)',
                          color: 'var(--text-primary)', fontSize: '0.95rem', fontFamily: 'inherit',
                          outline: 'none', transition: 'border-color 0.2s'
                        }}
                        onFocus={(e) => e.target.style.borderColor = 'var(--accent-blue)'} onBlur={(e) => e.target.style.borderColor = 'var(--border-glass)'}
                      />
                    </div>
                  </div>

                  <button 
                    type="submit" disabled={loading}
                    style={{
                      marginTop: '0.5rem', width: '100%', padding: '0.875rem', borderRadius: '8px',
                      background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-purple))',
                      color: '#FFF', border: 'none', fontSize: '1rem', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                      boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)', transition: 'all 0.2s', opacity: loading ? 0.8 : 1
                    }}
                  >
                    {loading ? <Loader2 size={20} className="spinner" /> : <>Sign In <ArrowRight size={18} /></>}
                  </button>
                </form>
                
                <div style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Don't have an account? <button onClick={() => { setView('signup'); setError(''); setSuccess(''); }} style={{ background: 'none', border: 'none', color: 'var(--accent-blue)', fontWeight: 600, cursor: 'pointer' }}>Sign up</button>
                </div>
              </motion.div>
            )}

            {/* SIGNUP VIEW */}
            {view === 'signup' && (
              <motion.div 
                key="signup"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}
                style={{
                  background: 'var(--bg-panel)', backdropFilter: 'blur(20px)', border: '1px solid var(--border-glass)',
                  borderRadius: '16px', padding: '3rem', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                }}
              >
                <button onClick={() => setView('login')} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', marginBottom: '1.5rem', fontSize: '0.85rem' }}>
                  <ArrowLeft size={16} /> Back to login
                </button>
                <div style={{ marginBottom: '2.5rem' }}>
                  <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem', letterSpacing: '-0.5px' }}>
                    Create an account
                  </h2>
                  <p style={{ color: 'var(--text-tertiary)', fontSize: '0.95rem' }}>
                    Join Aegis AI to secure your enterprise.
                  </p>
                </div>

                <form onSubmit={handleSignupSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div>
                    <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.5rem' }}>Full Name</label>
                    <div style={{ position: 'relative' }}>
                      <User size={18} color="var(--text-tertiary)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                      <input 
                        type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" required
                        style={{
                          width: '100%', padding: '0.75rem 1rem 0.75rem 2.75rem', borderRadius: '8px',
                          background: 'rgba(0, 0, 0, 0.2)', border: '1px solid var(--border-glass)',
                          color: 'var(--text-primary)', fontSize: '0.95rem', fontFamily: 'inherit',
                          outline: 'none', transition: 'border-color 0.2s'
                        }}
                        onFocus={(e) => e.target.style.borderColor = 'var(--accent-blue)'} onBlur={(e) => e.target.style.borderColor = 'var(--border-glass)'}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.5rem' }}>Email Address</label>
                    <div style={{ position: 'relative' }}>
                      <Mail size={18} color="var(--text-tertiary)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                      <input 
                        type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" required
                        style={{
                          width: '100%', padding: '0.75rem 1rem 0.75rem 2.75rem', borderRadius: '8px',
                          background: 'rgba(0, 0, 0, 0.2)', border: '1px solid var(--border-glass)',
                          color: 'var(--text-primary)', fontSize: '0.95rem', fontFamily: 'inherit',
                          outline: 'none', transition: 'border-color 0.2s'
                        }}
                        onFocus={(e) => e.target.style.borderColor = 'var(--accent-blue)'} onBlur={(e) => e.target.style.borderColor = 'var(--border-glass)'}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.5rem' }}>Password</label>
                    <div style={{ position: 'relative' }}>
                      <Lock size={18} color="var(--text-tertiary)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                      <input 
                        type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required minLength="8"
                        style={{
                          width: '100%', padding: '0.75rem 1rem 0.75rem 2.75rem', borderRadius: '8px',
                          background: 'rgba(0, 0, 0, 0.2)', border: '1px solid var(--border-glass)',
                          color: 'var(--text-primary)', fontSize: '0.95rem', fontFamily: 'inherit',
                          outline: 'none', transition: 'border-color 0.2s'
                        }}
                        onFocus={(e) => e.target.style.borderColor = 'var(--accent-blue)'} onBlur={(e) => e.target.style.borderColor = 'var(--border-glass)'}
                      />
                    </div>
                  </div>

                  <button 
                    type="submit" disabled={loading}
                    style={{
                      marginTop: '0.5rem', width: '100%', padding: '0.875rem', borderRadius: '8px',
                      background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-purple))',
                      color: '#FFF', border: 'none', fontSize: '1rem', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                      boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)', transition: 'all 0.2s', opacity: loading ? 0.8 : 1
                    }}
                  >
                    {loading ? <Loader2 size={20} className="spinner" /> : <>Sign Up <ArrowRight size={18} /></>}
                  </button>
                </form>
              </motion.div>
            )}

            {/* FORGOT PASSWORD VIEW */}
            {view === 'forgot' && (
              <motion.div 
                key="forgot"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}
                style={{
                  background: 'var(--bg-panel)', backdropFilter: 'blur(20px)', border: '1px solid var(--border-glass)',
                  borderRadius: '16px', padding: '3rem', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                }}
              >
                <button onClick={() => setView('login')} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', marginBottom: '1.5rem', fontSize: '0.85rem' }}>
                  <ArrowLeft size={16} /> Back to login
                </button>
                <div style={{ marginBottom: '2.5rem' }}>
                  <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem', letterSpacing: '-0.5px' }}>
                    Reset Password
                  </h2>
                  <p style={{ color: 'var(--text-tertiary)', fontSize: '0.95rem' }}>
                    Enter your email to receive a reset link.
                  </p>
                </div>

                <form onSubmit={handleForgotSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div>
                    <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.5rem' }}>Email Address</label>
                    <div style={{ position: 'relative' }}>
                      <Mail size={18} color="var(--text-tertiary)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                      <input 
                        type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@aegis.ai" required
                        style={{
                          width: '100%', padding: '0.75rem 1rem 0.75rem 2.75rem', borderRadius: '8px',
                          background: 'rgba(0, 0, 0, 0.2)', border: '1px solid var(--border-glass)',
                          color: 'var(--text-primary)', fontSize: '0.95rem', fontFamily: 'inherit',
                          outline: 'none', transition: 'border-color 0.2s'
                        }}
                        onFocus={(e) => e.target.style.borderColor = 'var(--accent-blue)'} onBlur={(e) => e.target.style.borderColor = 'var(--border-glass)'}
                      />
                    </div>
                  </div>

                  <button 
                    type="submit" disabled={loading}
                    style={{
                      marginTop: '0.5rem', width: '100%', padding: '0.875rem', borderRadius: '8px',
                      background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-purple))',
                      color: '#FFF', border: 'none', fontSize: '1rem', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                      boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)', transition: 'all 0.2s', opacity: loading ? 0.8 : 1
                    }}
                  >
                    {loading ? <Loader2 size={20} className="spinner" /> : <>Send Reset Link <ArrowRight size={18} /></>}
                  </button>
                </form>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>

    </div>
  );
};

export default Login;
