import React, { useState } from 'react';
import { Terminal, ShieldAlert, BookOpen, Mail, Trash2, Filter, CheckCircle2, AlertTriangle, ShieldOff } from 'lucide-react';
import { useWebSocket } from '../context/WebSocketContext';

export const LiveEventTerminal = () => {
  const { events, clearEvents } = useWebSocket();
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const filteredEvents = events.filter((ev) => {
    const matchesSearch =
      search === '' ||
      JSON.stringify(ev).toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;

    if (filter === 'ALL') return true;
    if (filter === 'DUPLICATES') return ev.duplicate || ev.step?.includes('DUPLICATE');
    if (filter === 'FRAUD') return ev.serviceName === 'fraud-service' || ev.step?.includes('FRAUD');
    if (filter === 'LEDGER') return ev.serviceName === 'ledger-service' || ev.step?.includes('LEDGER');
    if (filter === 'NOTIF') return ev.serviceName === 'notification-service' || ev.step?.includes('NOTIFICATION');

    return true;
  });

  return (
    <div className="glass-card" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Terminal size={20} color="var(--accent-emerald)" /> Live Event Stream & Log Terminal
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Real-time STOMP WebSocket feed from Notification & Consumer Microservices.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          
          <input
            type="text"
            placeholder="Search events / idempotency keys..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              padding: '6px 12px',
              borderRadius: '8px',
              background: 'rgba(15, 23, 42, 0.8)',
              border: '1px solid var(--bg-card-border)',
              color: 'var(--text-main)',
              fontSize: '0.8rem',
              outline: 'none',
              width: '200px'
            }}
          />

          <div style={{ display: 'flex', background: 'rgba(15, 23, 42, 0.8)', padding: '2px', borderRadius: '8px', border: '1px solid var(--bg-card-border)' }}>
            {['ALL', 'DUPLICATES', 'FRAUD', 'LEDGER', 'NOTIF'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  padding: '4px 10px',
                  borderRadius: '6px',
                  border: 'none',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: filter === f ? 'var(--accent-cyan)' : 'transparent',
                  color: filter === f ? '#000000' : 'var(--text-muted)',
                  transition: 'all 0.2s ease'
                }}
              >
                {f}
              </button>
            ))}
          </div>

          <button onClick={clearEvents} className="btn-secondary" style={{ padding: '6px 10px', fontSize: '0.75rem' }}>
            <Trash2 size={13} /> Clear Logs
          </button>
        </div>
      </div>

      {/* Terminal Viewport */}
      <div style={{
        background: '#04060a',
        borderRadius: '12px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '16px',
        height: '340px',
        overflowY: 'auto',
        fontFamily: 'var(--font-mono)',
        fontSize: '0.82rem'
      }}>
        {filteredEvents.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-dim)' }}>
            <Terminal size={36} style={{ opacity: 0.3, marginBottom: '12px' }} />
            <p>No WebSocket events received yet.</p>
            <p style={{ fontSize: '0.75rem', marginTop: '4px' }}>Use the Payment Producer control above to produce events!</p>
          </div>
        ) : (
          filteredEvents.map((ev, idx) => {
            const isDuplicate = ev.duplicate || ev.step?.includes('DUPLICATE');
            const isFraud = ev.step?.includes('FRAUD_DETECTED') || ev.status === 'FRAUD_FLAGGED' || ev.status === 'FLAGGED';

            return (
              <div
                key={idx}
                style={{
                  padding: '10px 12px',
                  marginBottom: '8px',
                  borderRadius: '6px',
                  background: isFraud 
                    ? 'rgba(244, 63, 94, 0.12)' 
                    : (isDuplicate ? 'rgba(245, 158, 11, 0.08)' : 'rgba(255, 255, 255, 0.02)'),
                  borderLeft: `4px solid ${
                    isFraud ? '#f43f5e' : (isDuplicate ? '#f59e0b' : '#10b981')
                  }`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '12px'
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>
                      {ev.timestamp ? new Date(ev.timestamp).toLocaleTimeString() : new Date().toLocaleTimeString()}
                    </span>

                    <span className={`badge ${
                      isFraud ? 'badge-rose' : (isDuplicate ? 'badge-amber' : 'badge-emerald')
                    }`} style={{ fontSize: '0.7rem' }}>
                      {isFraud ? <ShieldOff size={11} /> : (isDuplicate ? <AlertTriangle size={11} /> : <CheckCircle2 size={11} />)}
                      {ev.step || 'EVENT_PROCESSED'}
                    </span>

                    <span style={{ color: 'var(--accent-purple)', fontWeight: 600, fontSize: '0.75rem' }}>
                      [{ev.serviceName || 'notification-service'}]
                    </span>
                  </div>

                  <div style={{ color: isFraud ? '#fb7185' : 'var(--text-main)', margin: '4px 0', fontSize: '0.85rem', fontWeight: isFraud ? 600 : 400 }}>
                    {ev.message}
                  </div>

                  <div style={{ display: 'flex', gap: '16px', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                    <span>Payment ID: <strong style={{ color: '#38bdf8' }}>{ev.paymentId}</strong></span>
                    <span>Idempotency Key: <strong style={{ color: '#c084fc' }}>{ev.idempotencyKey}</strong></span>
                    {ev.customerId && <span>Customer: <strong style={{ color: '#34d399' }}>{ev.customerId}</strong></span>}
                  </div>
                </div>

                <div>
                  <span className={`badge ${
                    isFraud ? 'badge-rose' : (isDuplicate ? 'badge-amber' : 'badge-emerald')
                  }`}>
                    {isFraud ? 'FRAUD DETECTED' : (isDuplicate ? 'DUPLICATE SKIPPED' : 'PROCESSED')}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
