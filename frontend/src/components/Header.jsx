import React from 'react';
import { Activity, Server, Radio, ExternalLink, Mail, UserPlus, Inbox } from 'lucide-react';
import { useWebSocket } from '../context/WebSocketContext';

export const Header = ({ onOpenRegister, onOpenSmtp, onOpenInbox }) => {
  const { status } = useWebSocket();

  return (
    <header className="glass-card" style={{ padding: '16px 28px', marginBottom: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        
        {/* Title & Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #06b6d4, #8b5cf6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 20px rgba(6, 182, 212, 0.4)'
          }}>
            <Activity size={26} color="#ffffff" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '8px' }}>
              Kafka Financial Microservices <span className="gradient-text-cyan">Visualizer</span>
            </h1>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Spring Boot • Spring Cloud Eureka • API Gateway • 3-Broker KRaft • WebSockets
            </p>
          </div>
        </div>

        {/* System Badges & Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          
          {/* WebSocket Status */}
          <div className={`badge ${status === 'CONNECTED' ? 'badge-emerald' : 'badge-amber'}`}>
            <Radio size={14} className={status === 'CONNECTED' ? 'pulse-node' : ''} />
            WebSocket: {status}
          </div>

          {/* Broker Cluster Health */}
          <div className="badge badge-purple">
            <Server size={14} />
            3 KRaft Brokers
          </div>

          {/* Live Email Inbox View Modal */}
          <button 
            onClick={onOpenInbox} 
            className="btn-primary"
            style={{ padding: '8px 16px', fontSize: '0.85rem', background: 'linear-gradient(135deg, #10b981, #059669)', boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)' }}
          >
            <Inbox size={15} /> View Email Inbox
          </button>

          {/* Kafka UI Quick Link */}
          <a 
            href="http://localhost:8085" 
            target="_blank" 
            rel="noreferrer"
            className="btn-secondary"
            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
          >
            Kafka UI (8085) <ExternalLink size={13} />
          </a>

          {/* SMTP Real Email Setup Modal */}
          <button 
            onClick={onOpenSmtp} 
            className="btn-secondary"
            style={{ padding: '6px 12px', fontSize: '0.8rem', borderColor: 'rgba(139, 92, 246, 0.4)', color: '#c084fc' }}
          >
            <Mail size={14} /> SMTP Settings
          </button>

          {/* User Registration Modal Trigger */}
          <button 
            onClick={onOpenRegister} 
            className="btn-secondary"
            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
          >
            <UserPlus size={14} /> User Register
          </button>

        </div>
      </div>
    </header>
  );
};
