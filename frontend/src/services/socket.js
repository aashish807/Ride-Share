import { io } from 'socket.io-client';

let socket;

export function initSocket(token) {
  if (!socket) {
    socket = io(import.meta.env.VITE_BACKEND_URL || '/', {
      transports: ['websocket'],
      auth: {
        token,
      },
    });
  }
  return socket;
}

export function getSocket() {
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

