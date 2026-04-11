import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import api, { setAuthToken } from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [role, setRole] = useState(() => localStorage.getItem("roadassist-role"));
  const [user, setUser] = useState(null);
  const [mechanic, setMechanic] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    setAuthToken(null);
    localStorage.removeItem("roadassist-role");
    setRole(null);
    setUser(null);
    setMechanic(null);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("roadassist-token");
    const r = localStorage.getItem("roadassist-role");
    if (!token || !r) {
      setLoading(false);
      return;
    }
    setAuthToken(token);
    setRole(r);
    if (r === "admin") {
      setLoading(false);
      return;
    }
    (async () => {
      try {
        if (r === "customer") {
          const { data } = await api.get("/users/me");
          setUser(data);
        } else if (r === "mechanic") {
          const { data } = await api.get("/mechanics/me");
          setMechanic(data);
        }
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    })();
  }, [logout]);

  const loginCustomer = async (email, password) => {
    const { data } = await api.post("/auth/login/customer", { email, password });
    setAuthToken(data.token);
    localStorage.setItem("roadassist-role", "customer");
    setRole("customer");
    setUser(data.user);
    return data;
  };

  const loginMechanic = async (email, password) => {
    const { data } = await api.post("/auth/login/mechanic", { email, password });
    setAuthToken(data.token);
    localStorage.setItem("roadassist-role", "mechanic");
    setRole("mechanic");
    setMechanic(data.mechanic);
    return data;
  };

  const loginAdmin = async (email, password) => {
    const { data } = await api.post("/auth/login/admin", { email, password });
    setAuthToken(data.token);
    localStorage.setItem("roadassist-role", "admin");
    setRole("admin");
    return data;
  };

  const registerCustomer = async (payload) => {
    const { data } = await api.post("/auth/register/customer", payload);
    setAuthToken(data.token);
    localStorage.setItem("roadassist-role", "customer");
    setRole("customer");
    setUser(data.user);
    return data;
  };

  const registerMechanic = async (payload) => {
    const { data } = await api.post("/auth/register/mechanic", payload);
    setAuthToken(data.token);
    localStorage.setItem("roadassist-role", "mechanic");
    setRole("mechanic");
    setMechanic(data.mechanic);
    return data;
  };

  const refreshProfile = async () => {
    if (role === "customer") {
      const { data } = await api.get("/users/me");
      setUser(data);
    } else if (role === "mechanic") {
      const { data } = await api.get("/mechanics/me");
      setMechanic(data);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        role,
        user,
        mechanic,
        loading,
        loginCustomer,
        loginMechanic,
        loginAdmin,
        registerCustomer,
        registerMechanic,
        logout,
        refreshProfile,
        setUser,
        setMechanic,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth outside provider");
  return ctx;
}
