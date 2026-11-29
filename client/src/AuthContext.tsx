
import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode
} from "react";
import API_URL from "./config/api";

import { onAuthStateChanged, getIdToken } from "firebase/auth";
import auth from "./firebase";

type AuthContextType = {
  user: any;
  profile: any;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);

      if (!currentUser) {
        setProfile(null);
        setLoading(false);
        return;
      }

      getIdToken(currentUser)
        .then((token) => {
        return fetch(`${API_URL}/profile`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
        })
        .then((response) => {
          if (!response.ok) {
            throw new Error("Failed to load teacher profile.");
          }
          return response.json();
        })
        .then((data) => {
          setProfile(data.student || null);
        })
        .catch((error) => {
          console.error("Profile Error:", error.message);
          setProfile(null);
        })
        .finally(() => {
          setLoading(false);
        });
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading }}>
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
