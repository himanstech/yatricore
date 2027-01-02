'use client';

import { io } from 'socket.io-client';
import { API_BASE_URL, getUserToken } from './api';

let socketInstance = null;

export function getUserSocket() {
  if (typeof window === 'undefined') return null;
  const token = getUserToken();
  if (!socketInstance) {
    socketInstance = io(API_BASE_URL, {
      auth: { token: token || '' },
      transports: ['polling', 'websocket'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
    });
    socketInstance.on('connect_error', (err) => {
      console.warn('[Socket.IO] connection error:', err?.message || err);
    });
  } else {
    socketInstance.auth = { token: token || '' };
    if (!socketInstance.connected) {
      socketInstance.connect();
    }
  }
  return socketInstance;
}

export function syncUserSocketAuth(token) {
  if (!socketInstance) return;
  socketInstance.auth = { token: token || '' };
  if (socketInstance.connected) {
    socketInstance.emit('auth:sync', { token: token || '' });
  } else {
    socketInstance.connect();
  }
}

export function disconnectUserSocket() {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
}
