import React, { useState } from 'react';
import { WebSocketProvider } from './context/WebSocketContext';
import { Header } from './components/Header';
import { ProducerWizard } from './components/ProducerWizard';
import { ExecutionPipeline } from './components/ExecutionPipeline';
import { LiveEventTerminal } from './components/LiveEventTerminal';
import { IdempotencyTracker } from './components/IdempotencyTracker';
import { UserRegisterModal } from './components/UserRegisterModal';
import { SmtpConfigModal } from './components/SmtpConfigModal';
import { EmailInboxModal } from './components/EmailInboxModal';

function MainLayout() {
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isSmtpOpen, setIsSmtpOpen] = useState(false);
  const [isInboxOpen, setIsInboxOpen] = useState(false);
  const [activeEvent, setActiveEvent] = useState(null);

  const handleEventProduced = (eventData, isDuplicate) => {
    setActiveEvent({ ...eventData, isDuplicate, timestamp: Date.now() });
  };

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '24px 20px 60px 20px' }}>
      
      {/* Header Bar */}
      <Header 
        onOpenRegister={() => setIsRegisterOpen(true)} 
        onOpenSmtp={() => setIsSmtpOpen(true)}
        onOpenInbox={() => setIsInboxOpen(true)}
      />

      {/* Main Grid: Producer Control & Pipeline Visualizer */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px', marginBottom: '24px' }}>
        <ProducerWizard onEventProduced={handleEventProduced} />
        <ExecutionPipeline activeEvent={activeEvent} />
      </div>

      {/* Lower Section: Real-time Terminal Stream & Idempotency Audit */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
        <LiveEventTerminal />
        <IdempotencyTracker />
      </div>

      {/* Modals */}
      <UserRegisterModal 
        isOpen={isRegisterOpen} 
        onClose={() => setIsRegisterOpen(false)} 
      />

      <SmtpConfigModal 
        isOpen={isSmtpOpen}
        onClose={() => setIsSmtpOpen(false)}
      />

      <EmailInboxModal
        isOpen={isInboxOpen}
        onClose={() => setIsInboxOpen(false)}
      />

    </div>
  );
}

export default function App() {
  return (
    <WebSocketProvider>
      <MainLayout />
    </WebSocketProvider>
  );
}
