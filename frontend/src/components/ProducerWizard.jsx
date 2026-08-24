import React, { useState } from 'react';
import { Send, Copy, RefreshCw, AlertTriangle, Zap, CheckCircle2, ShieldAlert } from 'lucide-react';

export const ProducerWizard = ({ onEventProduced }) => {
  const [formData, setFormData] = useState({
    customerId: 'cust1998',
    accountID: 'ACC-998877',
    amount: '2500.00',
    currency: 'USD',
    channel: 'MOBILE',
    paymentType: 'P2P',
    idempotencyKey: 'idem-' + Math.floor(1000 + Math.random() * 9000),
  });

  const [loading, setLoading] = useState(false);
  const [lastProduced, setLastProduced] = useState(null);
  const [duplicateAlert, setDuplicateAlert] = useState(false);
  const [isFraudTest, setIsFraudTest] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const generateNewKey = () => {
    setFormData({
      ...formData,
      idempotencyKey: 'idem-' + Math.floor(1000 + Math.random() * 9000),
    });
    setDuplicateAlert(false);
    setIsFraudTest(false);
  };

  const handleSendPayment = async (isDuplicate = false, isFraud = false) => {
    setLoading(true);
    setIsFraudTest(isFraud);

    const idempotencyKey = isDuplicate ? formData.idempotencyKey : 'idem-' + Math.floor(1000 + Math.random() * 9000);
    if (!isDuplicate) {
      setFormData((prev) => ({ ...prev, idempotencyKey }));
    }

    const payload = {
      eventType: 'PaymentInitiated',
      eventTime: new Date().toISOString(),
      sourceSystem: 'mobile-banking',
      correlationId: 'corr-' + Math.floor(1000 + Math.random() * 9000),
      idempotencyKey: idempotencyKey,
      paymentId: 'PAY' + Date.now().toString().slice(-6),
      customerId: isFraud ? 'FRAUD_CUST99' : formData.customerId,
      accountID: formData.accountID,
      amount: isFraud ? '1500000.00' : formData.amount,
      currency: formData.currency,
      channel: formData.channel,
      paymentType: isFraud ? 'HIGH_RISK_SUSPICIOUS' : formData.paymentType,
      status: 'INITIATED',
    };

    try {
      const res = await fetch('/api/payments/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        setLastProduced(data);
        setDuplicateAlert(isDuplicate);
        if (onEventProduced) {
          onEventProduced(data, isDuplicate);
        }
      } else {
        console.error('Failed to publish payment event:', res.statusText);
      }
    } catch (err) {
      console.error('Error publishing event:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap size={20} color="var(--accent-cyan)" /> Payment Producer Control <span className="badge badge-cyan">Producer Service :8081</span>
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Sends idempotent <code style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>payment.initiated</code> payloads to Kafka.
          </p>
        </div>

        <button onClick={generateNewKey} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
          <RefreshCw size={14} /> New Idempotency Key
        </button>
      </div>

      {/* Form Fields */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '20px' }}>
        
        <div>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', fontWeight: 500 }}>
            Customer ID
          </label>
          <input
            type="text"
            name="customerId"
            value={formData.customerId}
            onChange={handleChange}
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: '8px',
              background: 'rgba(15, 23, 42, 0.8)',
              border: '1px solid var(--bg-card-border)',
              color: 'var(--text-main)',
              fontSize: '0.9rem',
              outline: 'none'
            }}
          />
        </div>

        <div>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', fontWeight: 500 }}>
            Account Number
          </label>
          <input
            type="text"
            name="accountID"
            value={formData.accountID}
            onChange={handleChange}
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: '8px',
              background: 'rgba(15, 23, 42, 0.8)',
              border: '1px solid var(--bg-card-border)',
              color: 'var(--text-main)',
              fontSize: '0.9rem',
              outline: 'none'
            }}
          />
        </div>

        <div>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', fontWeight: 500 }}>
            Amount & Currency
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              style={{
                flex: 1,
                padding: '10px 14px',
                borderRadius: '8px',
                background: 'rgba(15, 23, 42, 0.8)',
                border: '1px solid var(--bg-card-border)',
                color: 'var(--text-main)',
                fontSize: '0.9rem',
                outline: 'none'
              }}
            />
            <select
              name="currency"
              value={formData.currency}
              onChange={handleChange}
              style={{
                width: '80px',
                padding: '10px 10px',
                borderRadius: '8px',
                background: 'rgba(15, 23, 42, 0.8)',
                border: '1px solid var(--bg-card-border)',
                color: 'var(--text-main)',
                fontSize: '0.9rem',
                outline: 'none'
              }}
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="INR">INR</option>
            </select>
          </div>
        </div>

        <div>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', fontWeight: 500 }}>
            Idempotency Key (Unique Ref)
          </label>
          <input
            type="text"
            name="idempotencyKey"
            value={formData.idempotencyKey}
            onChange={handleChange}
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: '8px',
              background: 'rgba(15, 23, 42, 0.8)',
              border: '1px solid rgba(139, 92, 246, 0.5)',
              color: '#c084fc',
              fontWeight: 600,
              fontFamily: 'var(--font-mono)',
              fontSize: '0.9rem',
              outline: 'none'
            }}
          />
        </div>

      </div>

      {/* Producer Actions */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
        
        {/* Produce Normal Event */}
        <button
          onClick={() => handleSendPayment(false, false)}
          disabled={loading}
          className="btn-primary"
        >
          <Send size={16} /> Produce Normal Payment
        </button>

        {/* Send Fraudulent Payment Test */}
        <button
          onClick={() => handleSendPayment(false, true)}
          disabled={loading}
          className="btn-secondary"
          style={{ borderColor: 'rgba(244, 63, 94, 0.4)', color: '#fb7185', background: 'rgba(244, 63, 94, 0.1)' }}
          title="Sends a $1,500,000 payment with FRAUD_CUST99 to trigger Fraud Service detection rule"
        >
          <ShieldAlert size={16} /> Send Fraudulent Payment ($1.5M Test)
        </button>

        {/* Simulate Duplicate Re-delivery */}
        <button
          onClick={() => handleSendPayment(true, false)}
          disabled={loading}
          className="btn-amber"
          title="Sends another payment with the EXACT SAME Idempotency Key to verify duplicate rejection by consumers"
        >
          <Copy size={16} /> Send Duplicate Event (Test Idempotency)
        </button>

      </div>

      {/* Confirmation Alert */}
      {lastProduced && (
        <div style={{
          marginTop: '18px',
          padding: '14px 18px',
          borderRadius: '10px',
          background: isFraudTest 
            ? 'rgba(244, 63, 94, 0.12)' 
            : (duplicateAlert ? 'rgba(245, 158, 11, 0.12)' : 'rgba(16, 185, 129, 0.12)'),
          border: `1px solid ${
            isFraudTest 
              ? 'rgba(244, 63, 94, 0.3)' 
              : (duplicateAlert ? 'rgba(245, 158, 11, 0.3)' : 'rgba(16, 185, 129, 0.3)')
          }`,
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          {isFraudTest ? (
            <ShieldAlert size={22} color="#fb7185" />
          ) : duplicateAlert ? (
            <AlertTriangle size={22} color="#fbbf24" />
          ) : (
            <CheckCircle2 size={22} color="#34d399" />
          )}
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.9rem', color: isFraudTest ? '#fb7185' : (duplicateAlert ? '#fbbf24' : '#34d399') }}>
              {isFraudTest 
                ? `High-Risk Payment Event Published! ($1,500,000 USD - Customer: FRAUD_CUST99)`
                : duplicateAlert 
                  ? `Duplicate Event Published! (Idempotency Key: ${lastProduced.idempotencyKey})`
                  : `Payment Event Published to Kafka Topic: payment.initiated`
              }
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>
              PaymentID: {lastProduced.paymentId} | Amount: ${lastProduced.amount} {lastProduced.currency} | CorrelationID: {lastProduced.correlationId}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
