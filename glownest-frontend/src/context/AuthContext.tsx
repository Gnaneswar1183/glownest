import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

type UserRole = "CUSTOMER" | "VENDOR";

interface AuthContextType {
  token: string | null;
  role: UserRole | null;
  userName: string | null;
  isAuthenticated: boolean;
  login: (token: string, role: UserRole, fallbackName?: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getNameFromToken(token: string): string | null {
  try {
    const payload = token.split(".")[1];

    if (!payload) return null;

    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = JSON.parse(atob(base64));

    return (
      decoded.fullName ||
      decoded.name ||
      decoded.full_name ||
      null
    );
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem("token")
  );

  const [role, setRole] = useState<UserRole | null>(
    () => localStorage.getItem("role") as UserRole | null
  );

  const [userName, setUserName] = useState<string | null>(
    () => localStorage.getItem("userName")
  );

  const login = (
    newToken: string,
    newRole: UserRole,
    fallbackName?: string
  ) => {
    const extractedName = getNameFromToken(newToken);
    const finalName = extractedName || fallbackName || "User";

    localStorage.setItem("token", newToken);
    localStorage.setItem("role", newRole);
    localStorage.setItem("userName", finalName);

    setToken(newToken);
    setRole(newRole);
    setUserName(finalName);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("userName");

    setToken(null);
    setRole(null);
    setUserName(null);
  };

  const value: AuthContextType = {
    token,
    role,
    userName,
    isAuthenticated: Boolean(token),
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}