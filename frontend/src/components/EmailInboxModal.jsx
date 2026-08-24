import React, { useEffect, useState } from 'react';
import { X, Mail, RefreshCw, CheckCircle2, Inbox } from 'lucide-react';

export const EmailInboxModal = ({ isOpen, onClose }) => {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState(null);

  const fetchInbox = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/users/inbox');
      if (res.ok) {
        const data = await res.json();
        setEmails(data || []);
        if (data.length > 0 && !selectedEmail) {
          setSelectedEmail(data[0]);
        }
      }
    } catch (err) {
      console.error('Error fetching inbox:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchInbox();
      const interval = setInterval(fetchInbox, 3000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.75)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '850px', height: '560px', padding: '24px', position: 'relative', display: 'flex', flexDirection: 'column' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid var(--bg-card-border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'rgba(6, 182, 212, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-cyan)'
            }}>
              <Inbox size={22} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Live SMTP Email Inbox</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Sender: <code style={{ color: 'var(--accent-cyan)' }}>donotreply@mobilebanking.com</code> • REAL SMTP Port 3025
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button onClick={fetchInbox} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
              <RefreshCw size={14} className={loading ? 'pulse-node' : ''} /> Refresh Inbox
            </button>
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Master-Detail Email Layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '16px', flex: 1, minHeight: 0 }}>
          
          {/* Email List */}
          <div style={{ background: 'rgba(15, 23, 42, 0.6)', borderRadius: '10px', padding: '10px', overflowY: 'auto', border: '1px solid var(--bg-card-border)' }}>
            {emails.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px 10px', color: 'var(--text-dim)', fontSize: '0.85rem' }}>
                No emails received yet. Produce a payment event to trigger email dispatch!
              </div>
            ) : (
              emails.map((msg) => (
                <div
                  key={msg.id}
                  onClick={() => setSelectedEmail(msg)}
                  style={{
                    padding: '12px',
                    marginBottom: '8px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    background: selectedEmail?.id === msg.id ? 'rgba(6, 182, 212, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                    border: `1px solid ${selectedEmail?.id === msg.id ? 'rgba(6, 182, 212, 0.4)' : 'transparent'}`,
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ fontSize: '0.75rem', color: '#38bdf8', fontWeight: 600, display: 'flex', justifyContent: 'space-between' }}>
                    <span>From: {msg.from}</span>
                    <span className="badge badge-emerald" style={{ fontSize: '0.65rem' }}>DELIVERED</span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-main)', margin: '4px 0' }}>
                    {msg.subject}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    To: {msg.to} • {new Date(msg.sentAt).toLocaleTimeString()}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Email Preview Detail */}
          <div style={{ background: '#04060a', borderRadius: '10px', padding: '20px', border: '1px solid var(--bg-card-border)', display: 'flex', flexDirection: 'column' }}>
            {selectedEmail ? (
              <>
                <div style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '12px', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '8px' }}>
                    {selectedEmail.subject}
                  </h3>
                  <div style={{ display: 'flex', gap: '20px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    <div>From: <strong style={{ color: 'var(--accent-cyan)' }}>{selectedEmail.from}</strong></div>
                    <div>To: <strong style={{ color: '#34d399' }}>{selectedEmail.to}</strong></div>
                    <div>Time: {new Date(selectedEmail.sentAt).toLocaleString()}</div>
                  </div>
                </div>

                <div style={{
                  flex: 1,
                  whiteSpace: 'pre-wrap',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.88rem',
                  lineHeight: '1.6',
                  color: '#e2e8f0',
                  background: 'rgba(15, 23, 42, 0.5)',
                  padding: '16px',
                  borderRadius: '8px',
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                  overflowY: 'auto'
                }}>
                  {selectedEmail.body}
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, color: 'var(--text-dim)' }}>
                Select an email from the list to view full content.
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
