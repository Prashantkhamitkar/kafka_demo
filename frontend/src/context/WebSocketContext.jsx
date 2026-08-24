import React, { createContext, useContext, useEffect, useState } from 'react';
import { Client } from '@stomp/stompjs';

const WebSocketContext = createContext(null);

export const WebSocketProvider = ({ children }) => {
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState('DISCONNECTED');
  const [stompClient, setStompClient] = useState(null);

  useEffect(() => {
    // Protocol calculation for WebSocket
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.hostname}:8084/ws-events-raw`;

    const client = new Client({
      brokerURL: wsUrl,
      reconnectDelay: 3000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        setStatus('CONNECTED');
        console.log('[WEBSOCKET CONNECTED] Connected to Notification Service WebSocket');

        client.subscribe('/topic/payment-events', (message) => {
          try {
            const body = JSON.parse(message.body);
            console.log('[WEBSOCKET MESSAGE RECEIVED]', body);
            setEvents((prev) => [body, ...prev.slice(0, 99)]); // Keep last 100 events
          } catch (e) {
            console.error('Error parsing STOMP message:', e);
          }
        });
      },
      onDisconnect: () => {
        setStatus('DISCONNECTED');
        console.log('[WEBSOCKET DISCONNECTED]');
      },
      onStompError: (frame) => {
        console.error('Broker reported error: ' + frame.headers['message']);
        setStatus('ERROR');
      },
    });

    client.activate();
    setStompClient(client);

    return () => {
      if (client) {
        client.deactivate();
      }
    };
  }, []);

  const addManualEvent = (event) => {
    setEvents((prev) => [event, ...prev.slice(0, 99)]);
  };

  const clearEvents = () => {
    setEvents([]);
  };

  return (
    <WebSocketContext.Provider value={{ events, status, addManualEvent, clearEvents }}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocket = () => useContext(WebSocketContext);
