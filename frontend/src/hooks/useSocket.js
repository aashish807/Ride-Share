import { useEffect } from 'react';
import { initSocket, getSocket } from '../services/socket.js';
import useAuth from './useAuth.js';

export default function useSocket(onReady) {
  const { token, user } = useAuth();

  useEffect(() => {
    if (!token || !user) return;
    const socket = initSocket(token);
    socket.emit('register', { userId: user.id, role: user.role });
    if (onReady) {
      onReady(socket);
    }
    return () => {
      socket.off('rideRequest');
      socket.off('rideStatusUpdate');
      socket.off('driverLocationUpdate');
      socket.off('rideResponse');
    };
  }, [token, user, onReady]);

  return getSocket();
}

