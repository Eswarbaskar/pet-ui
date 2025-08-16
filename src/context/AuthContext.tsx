import { createContext, useState, useContext, useEffect } from "react";
import type { ReactNode } from "react"
import axios from "axios";

const API = "http://localhost:5000/api";

type User = { _id: string; name: string; email: string; role: string };
type AuthContextType = {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
   
useEffect(() => {
  if (token) {
    axios.get(`${API}/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    .then((res) => setUser(res.data))
    .catch((err) => {
      console.error("Auth error:", err.response?.data || err.message);
      logout();
    });
  }
}, [token]);


  const login = async (email: string, password: string) => {
    const res = await axios.post(`${API}/login`, { email, password });
    
    setToken(res.data.token);
    localStorage.setItem("token", res.data.token);
    setUser(res.data.user);
  };

  const register = async (username: string, email: string, password: string) => {
    const res = await axios.post(`${API}/register`, { username, email, password });
    setToken(res.data.token);
    localStorage.setItem("token", res.data.token);
    setUser(res.data.user);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
