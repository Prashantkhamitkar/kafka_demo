import React, { useEffect, useState } from 'react';
import { ShieldCheck, BookOpen, RefreshCw, CheckCircle2 } from 'lucide-react';

export const IdempotencyTracker = () => {
  const [ledgerEntries, setLedgerEntries] = useState([]);
  const [fraudKeys, setFraudKeys] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const [ledgerRes, fraudRes] = await Promise.all([
        fetch('/api/ledger/entries').catch(() => null),
        fetch('/api/fraud/idempotency-keys').catch(() => null),
      ]);

      if (ledgerRes && ledgerRes.ok) {
        const data = await ledgerRes.json();
        setLedgerEntries(data || []);
      }
      if (fraudRes && fraudRes.ok) {
        const keys = await fraudRes.json();
        setFraudKeys(Array.from(keys || []));
      }
    } catch (e) {
      console.error('Error fetching idempotency records:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
    const interval = setInterval(fetchRecords, 5000); // Auto-refresh every 5s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="glass-card" style={{ padding: '24px', marginTop: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={20} color="var(--accent-emerald)" /> Microservices Idempotency & Ledger Audit
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Verifies single debit execution per <code style={{ color: 'var(--accent-purple)' }}>idempotencyKey</code> across Ledger and Fraud microservices.
          </p>
        </div>

        <button onClick={fetchRecords} disabled={loading} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
          <RefreshCw size={14} className={loading ? 'pulse-node' : ''} /> Refresh Ledger Audit
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        
        {/* Ledger Entries Table */}
        <div style={{ background: 'rgba(15, 23, 42, 0.6)', borderRadius: '12px', padding: '16px', border: '1px solid var(--bg-card-border)' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: '#34d399' }}>
            <BookOpen size={16} /> Ledger Service Debits Recorded ({ledgerEntries.length})
          </h3>

          <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
            {ledgerEntries.length === 0 ? (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', textAlign: 'center', padding: '20px 0' }}>
                No debit transactions recorded yet.
              </p>
            ) : (
              ledgerEntries.map((entry, i) => (
                <div
                  key={i}
                  style={{
                    padding: '8px 10px',
                    marginBottom: '6px',
                    borderRadius: '6px',
                    background: 'rgba(255, 255, 255, 0.03)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.78rem'
                  }}
                >
                  <div>
                    <strong style={{ color: '#38bdf8' }}>{entry.transactionId}</strong>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>
                      Acc: {entry.accountId} | Key: <span style={{ color: '#c084fc' }}>{entry.idempotencyKey}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className="badge badge-emerald" style={{ fontSize: '0.7rem' }}>
                      ${entry.amount} {entry.currency}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Fraud Service Idempotency Key Vault */}
        <div style={{ background: 'rgba(15, 23, 42, 0.6)', borderRadius: '12px', padding: '16px', border: '1px solid var(--bg-card-border)' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: '#c084fc' }}>
            <ShieldCheck size={16} /> Fraud Service Processed Keys Vault ({fraudKeys.length})
          </h3>

          <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
            {fraudKeys.length === 0 ? (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', textAlign: 'center', padding: '20px 0' }}>
                No idempotency keys recorded yet.
              </p>
            ) : (
              fraudKeys.map((keyStr, i) => (
                <div
                  key={i}
                  style={{
                    padding: '8px 10px',
                    marginBottom: '6px',
                    borderRadius: '6px',
                    background: 'rgba(139, 92, 246, 0.08)',
                    border: '1px solid rgba(139, 92, 246, 0.2)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.8rem',
                    fontFamily: 'var(--font-mono)'
                  }}
                >
                  <span style={{ color: '#c084fc' }}>{keyStr}</span>
                  <span className="badge badge-purple" style={{ fontSize: '0.65rem' }}>
                    <CheckCircle2 size={10} /> IDEMPOTENT RECORDED
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
