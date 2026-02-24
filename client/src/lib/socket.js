/**
 * Socket.io client
 */

import { io } from 'socket.io-client';
import { useAuthStore } from '../stores/authStore';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

let socket = null;

export const connectSocket = () => {
  if (socket?.connected) return socket;

  socket = io(SOCKET_URL, {
    transports: ['websocket', 'polling'],
    auth: { token: useAuthStore.getState().accessToken },
  });

  socket.on('connect', () => {
    console.log('Socket connected:', socket.id);

    const user = useAuthStore.getState().user;
    if (user) {
      socket.emit('subscribe', {
        userId: user.id,
        countyId: user.county_id,
        role: user.role,
      });
    }
  });

  socket.on('disconnect', (reason) => {
    console.log('Socket disconnected:', reason);
  });

  return socket;
};

export const getSocket = () => socket;

export const subscribeToEvent = (event, handler) => {
  if (socket) {
    socket.on(event, handler);
  }
};

export const unsubscribeFromEvent = (event, handler) => {
  if (socket) {
    socket.off(event, handler);
  }
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
