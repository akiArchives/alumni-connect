import React, {
  createContext,
  useState,
  useEffect,
  useContext,
  type ReactNode,
} from "react";
import { fetchUser } from "../api/fetchUser";
import { Login } from "../api/login";
import { Logout } from "../api/logout";
import { Signup } from "../api/signup";
import type { LoginFormProps, SignupFormProps } from "../auth_Props";
import { RefreshToken } from "../api/refreshTokens";

interface User {
  name: string;
  status: "unverified" | "verified" | "admin";
  is_admin: boolean;
  first_name?: string;
  last_name?: string;
  email?: string;
  id_num?: string;
  year_grad?: string;
  program_code?: string;
  date_created?: string;
}

interface AuthContextType {
  user: User | null;
  userId: string | number | undefined;
  login: (form: LoginFormProps) => Promise<any>;
  signup: (form: SignupFormProps) => Promise<any>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  async function refreshToken() {
    await RefreshToken();
  }

  useEffect(() => {
    async function init() {
      try {
        const userData = await fetchUser(refreshToken);
        setUser(userData);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    // Run immediately on mount
    init();

    // Set interval to run every 20 minutes (20 * 60 * 1000 ms)
    const intervalId = setInterval(() => {
      init();
    }, 20 * 60 * 1000);

    // Clear interval on unmount
    return () => clearInterval(intervalId);
  }, []);

  console.log(user);

  async function login(form: LoginFormProps) {
    const res = await Login(form);
    if (res?.error === undefined) {
      const data = await fetchUser(refreshToken);
      setUser(data);
      return data;
    }
    return res;
  }

  async function signup(form: SignupFormProps) {
    const result = await Signup(form);
    if (!result?.error) {
      const loginData = await login({
        email: form.email,
        password: form.password,
        remember: false,
      });
      console.log(loginData);
      return loginData;
    }
    return result;
  }

  async function logout() {
    await Logout();
    setUser(null);
  }

  // Normalize user ID access: checks id_num, id, _id, or user_id
  const userId = user
    ? (user as any).id_num ||
      (user as any).id ||
      (user as any)._id ||
      (user as any).user_id
    : undefined;

  return (
    <AuthContext.Provider
      value={{ user, userId, login, signup, logout, refreshToken, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
