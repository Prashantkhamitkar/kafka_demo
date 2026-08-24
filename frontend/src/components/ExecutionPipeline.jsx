import React from 'react';
import { Layers, Database, ShieldAlert, BookOpen, Mail, ArrowRight, ShieldCheck } from 'lucide-react';

export const ExecutionPipeline = ({ activeEvent }) => {
  return (
    <div className="glass-card" style={{ padding: '24px', marginBottom: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Layers size={20} color="var(--accent-purple)" /> Sequential Saga Architecture (Fraud-Gated Execution)
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Producer $\rightarrow$ <code style={{ color: 'var(--accent-cyan)' }}>payment.initiated</code> $\rightarrow$ Fraud Check $\rightarrow$ <code style={{ color: 'var(--accent-emerald)' }}>payment.validated</code> $\rightarrow$ Ledger Debit.
          </p>
        </div>

        <div className="badge badge-purple">
          3 Topics: payment.initiated • payment.validated • payment.fraud_rejected
        </div>
      </div>

      {/* Architecture Flow Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        alignItems: 'center',
        position: 'relative'
      }}>
        
        {/* Step 1: Producer */}
        <div className="glass-card pulse-node" style={{
          padding: '16px',
          borderColor: 'rgba(6, 182, 212, 0.4)',
          background: 'rgba(6, 182, 212, 0.06)',
          textAlign: 'center'
        }}>
          <div style={{
            width: '38px',
            height: '38px',
            margin: '0 auto 8px auto',
            borderRadius: '50%',
            background: 'rgba(6, 182, 212, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#38bdf8'
          }}>
            <Layers size={20} />
          </div>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>1. Payment Service</h3>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: '2px 0 6px 0' }}>Port 8081 • Producer</p>
          <span className="badge badge-cyan" style={{ fontSize: '0.65rem' }}>payment.initiated</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', color: 'var(--accent-cyan)' }}>
          <ArrowRight size={20} className="pulse-node" />
        </div>

        {/* Step 2: Fraud Service */}
        <div className="glass-card pulse-node" style={{
          padding: '16px',
          borderColor: 'rgba(244, 63, 94, 0.4)',
          background: 'rgba(244, 63, 94, 0.06)',
          textAlign: 'center'
        }}>
          <div style={{
            width: '38px',
            height: '38px',
            margin: '0 auto 8px auto',
            borderRadius: '50%',
            background: 'rgba(244, 63, 94, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fb7185'
          }}>
            <ShieldAlert size={20} />
          </div>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>2. Fraud Service</h3>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: '2px 0 6px 0' }}>Port 8082 • Risk Check</p>
          <span className="badge badge-amber" style={{ fontSize: '0.65rem' }}>Evaluates Risk Rules</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', color: 'var(--accent-purple)' }}>
          <ArrowRight size={20} className="pulse-node" />
        </div>

        {/* Step 3: Kafka Broker Topics */}
        <div className="glass-card pulse-node" style={{
          padding: '16px',
          borderColor: 'rgba(139, 92, 246, 0.4)',
          background: 'rgba(139, 92, 246, 0.06)',
          textAlign: 'center'
        }}>
          <div style={{
            width: '38px',
            height: '38px',
            margin: '0 auto 8px auto',
            borderRadius: '50%',
            background: 'rgba(139, 92, 246, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#c084fc'
          }}>
            <Database size={20} />
          </div>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>3. Kafka Topics</h3>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: '2px 0 6px 0' }}>3 Brokers in sync</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center' }}>
            <span className="badge badge-emerald" style={{ fontSize: '0.65rem' }}>payment.validated</span>
            <span className="badge badge-rose" style={{ fontSize: '0.65rem' }}>payment.fraud_rejected</span>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', color: 'var(--accent-emerald)' }}>
          <ArrowRight size={20} className="pulse-node" />
        </div>

        {/* Step 4: Ledger & Notification Services */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          
          <div className="glass-card" style={{
            padding: '10px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            borderColor: 'rgba(16, 185, 129, 0.3)'
          }}>
            <BookOpen size={16} color="#34d399" />
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.8rem' }}>4. Ledger Service</div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Debits ONLY if Validated</div>
            </div>
          </div>

          <div className="glass-card" style={{
            padding: '10px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            borderColor: 'rgba(6, 182, 212, 0.3)'
          }}>
            <Mail size={16} color="#38bdf8" />
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.8rem' }}>Notification Service</div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Email Alerts & WebSockets</div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
