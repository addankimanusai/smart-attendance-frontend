import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/axios';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore only a short-lived browser session, then verify it with the API.
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const token = sessionStorage.getItem('token');
        if (!token) return;
        const { data } = await API.get('/auth/me');
        sessionStorage.setItem('user', JSON.stringify(data));
        setUser(data);
      } catch (error) {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
      } finally {
        setLoading(false);
      }
    };
    restoreSession();
  }, []);

  const login = async (email, password) => {
    try {
      const { data } = await API.post('/auth/login', { email, password });
      sessionStorage.setItem('token', data.token);
      sessionStorage.setItem('user', JSON.stringify(data));
      setUser(data);
      toast.success(`Welcome back, ${data.name}!`);
      return data;
    } catch (error) {
      const msg = error.response?.data?.errors?.[0]?.message || error.response?.data?.message || 'Login failed';
      toast.error(msg);
      throw error;
    }
  };

  const register = async (name, email, password, role, department, rollNumber, year) => {
    try {
      const { data } = await API.post('/auth/register', { name, email, password, role, department, rollNumber, year });
      // Do not log in, as account is PENDING
      toast.success(data.message || 'Account created successfully!');
      return data;
    } catch (error) {
      const msg = error.response?.data?.errors?.[0]?.message || error.response?.data?.message || 'Registration failed';
      toast.error(msg);
      throw error;
    }
  };

  const logout = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    setUser(null);
    toast.success('Logged out successfully');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
