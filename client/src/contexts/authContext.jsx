import { createContext, useContext, useEffect, useState } from "react"; // ADDED useEffect
import { apiFetch } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true); // ADDED: loading state for auth check

    // ADDED: restore user on page refresh
  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const data = await apiFetch("/auth/me", {
          method: "GET",
        });
        setUser(data?.user || null);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentUser();
  }, []);

  const register = async (payload) => {
    return await apiFetch("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  };

  const verifyEmail = async (payload) => {
    return await apiFetch("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  };

  const resendVerificationOtp = async (email) => {
    return await apiFetch("/auth/resend-verification-otp", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  };

  const login = async (payload) => {
    const data = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (data.user) {
      setUser(data.user);
    }

    return data;
  };

  const forgotPassword = async (email) => {
    return await apiFetch("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  };

  const resetPassword = async (payload) => {
    return await apiFetch("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  };

  //ADDED: logout helper
  const logout = async () => {
    await apiFetch("/auth/logout", {
      method: "POST",
    });

    setUser(null); // clear frontend state
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        register,
        verifyEmail,
        resendVerificationOtp,
        login,
        forgotPassword,
        resetPassword,
        loading, // ADDED: expose loading to components
        logout,
      }}
    >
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