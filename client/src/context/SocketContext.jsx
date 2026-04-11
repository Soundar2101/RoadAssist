import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext.jsx";

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { role } = useAuth();
  const [socket, setSocket] = useState(null);

  const connect = useCallback(() => {
    const token = localStorage.getItem("roadassist-token");
    if (!token || role === "admin") {
      setSocket(null);
      return null;
    }
    const url =
      import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";
    const s = io(url, {
        auth: { token },
        transports: ["websocket", "polling"],
      }
    );
    setSocket(s);
    return s;
  }, [role]);

  useEffect(() => {
    const s = connect();
    return () => {
      s?.disconnect();
    };
  }, [connect]);

  return (
    <SocketContext.Provider value={{ socket, reconnect: connect }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
