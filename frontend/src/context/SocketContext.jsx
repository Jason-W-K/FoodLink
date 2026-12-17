
import {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react';

import { io } from 'socket.io-client';

const SocketContext = createContext(null);

const SOCKET_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
)
  .replace(/\/api\/?$/, '')
  .replace(/\/$/, '');

export function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    let activeSocket = null;

    const connectSocket = () => {
      const token = localStorage.getItem('foodlink_token');

      // No authenticated user: disconnect.
      if (!token) {
        if (activeSocket) {
          activeSocket.disconnect();
          activeSocket = null;
        }

        setSocket(null);
        return;
      }

      // Avoid duplicate connections.
      if (activeSocket?.connected) {
        return;
      }

      if (activeSocket) {
        activeSocket.disconnect();
      }

      activeSocket = io(SOCKET_URL, {
        auth: { token },
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000
      });

      setSocket(activeSocket);
    };

    connectSocket();

    window.addEventListener(
      'foodlink-auth-change',
      connectSocket
    );

    window.addEventListener(
      'storage',
      connectSocket
    );

    return () => {
      window.removeEventListener(
        'foodlink-auth-change',
        connectSocket
      );

      window.removeEventListener(
        'storage',
        connectSocket
      );

      if (activeSocket) {
        activeSocket.disconnect();
      }
    };
  }, []);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
