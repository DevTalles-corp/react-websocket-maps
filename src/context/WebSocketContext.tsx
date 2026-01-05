import {
  createContext,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { Client, LatLng } from '../types';

type ConnectionStatus =
  | 'offline'
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'error';

// Tipados específicos
export type SocketMessage =
  | {
      type: 'CLIENT_REGISTER';
      payload: { name: string; color: string; coords: LatLng };
    }
  | { type: 'CLIENT_MOVE'; payload: { clientId: string; coords: LatLng } }
  | { type: 'GET_CLIENTS' };

export type SocketResponse =
  | { type: 'ERROR'; payload: { message: string } }
  | { type: 'WELCOME'; payload: Client }
  | { type: 'CLIENTS_STATE'; payload: Client[] }
  | { type: 'CLIENT_JOINED'; payload: Client }
  | { type: 'CLIENT_MOVED'; payload: Client }
  | { type: 'CLIENT_LEFT'; payload: { clientId: string } };

interface WebSocketContextState {
  status: ConnectionStatus;
  send: (message: SocketMessage) => void;
}

// eslint-disable-next-line react-refresh/only-export-components
export const WebSocketContext = createContext({} as WebSocketContextState);

interface Props {
  children: ReactNode;
  url: string;
}

export const WebSocketProvider = ({ children, url }: Props) => {
  const [status, setStatus] = useState<ConnectionStatus>('offline');
  const [socket, setSocket] = useState<WebSocket | null>(null);

  const connect = useCallback(() => {
    const ws = new WebSocket(url);

    ws.addEventListener('open', () => {
      setSocket(ws);
      setStatus('connected');
    });

    ws.addEventListener('close', () => {
      setSocket(null);
      setStatus('disconnected');
    });

    ws.addEventListener('error', (event) => {
      console.log({ customError: event });
    });

    ws.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      console.log({ message });
      // TODO: aquí tenemos que emitir los mensajes
    });

    return ws;
  }, [url]);

  // useEffect(() => {
  //   const ws = connect();

  //   return () => {
  //     if (ws.readyState === WebSocket.OPEN) {
  //       ws.close();
  //     }
  //   };
  // }, [connect]);

  // Función básica de re-conexión
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (status === 'disconnected') {
      interval = setInterval(() => {
        console.log('Reconnecting every 1 second...');
        connect();
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [status, connect]);

  const send = (message: SocketMessage) => {
    if (!socket) throw new Error('Socket not connected');
    if (status !== 'connected')
      throw new Error('Socket not connected (status)');

    const jsonMessage = JSON.stringify(message);
    socket.send(jsonMessage);
  };

  return (
    <WebSocketContext
      value={{
        status: status,
        send: send,
      }}
    >
      {children}
    </WebSocketContext>
  );
};
