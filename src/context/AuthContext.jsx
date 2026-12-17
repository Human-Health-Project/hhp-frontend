"use client";

import { createContext, useCallback, useContext, useRef, useState, useEffect } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
} from "firebase/auth";
import {
  auth,
  googleProvider,
  facebookProvider,
  appleProvider,
  microsoftProvider,
} from "../firebase/config";
import { api } from "../services/api";

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const backendSessionRef = useRef(null);

  const establishBackendSession = useCallback(async (user, forceRefresh = false) => {
    if (backendSessionRef.current?.uid === user.uid) {
      return backendSessionRef.current.promise;
    }

    const promise = (async () => {
      try {
        const token = await user.getIdToken(forceRefresh);
        await api.establishSession(token);
        return user;
      } catch (error) {
        const sessionError = new Error("We could not complete sign-in with the HHP service. Please try again.");
        sessionError.code = "auth/backend-session-failed";
        sessionError.cause = error;
        throw sessionError;
      } finally {
        if (backendSessionRef.current?.promise === promise) {
          backendSessionRef.current = null;
        }
      }
    })();

    backendSessionRef.current = { uid: user.uid, promise };
    return promise;
  }, []);

  // Email/Password Sign Up
  async function signup(email, password) {
    return createUserWithEmailAndPassword(auth, email, password);
  }

  function sendVerificationEmail(user) {
    return sendEmailVerification(user, {
      url: `${window.location.origin}/login?email_verified=1`,
    });
  }

  // Email/Password Login
  async function login(email, password) {
    const credential = await signInWithEmailAndPassword(auth, email, password);

    if (!credential.user.emailVerified) {
      await signOut(auth);
      const verificationError = new Error("Email verification is required.");
      verificationError.code = "auth/email-not-verified";
      throw verificationError;
    }

    await establishBackendSession(credential.user);
    return credential;
  }

  // Google Sign In
  async function signInWithGoogle() {
    const credential = await signInWithPopup(auth, googleProvider);
    await establishBackendSession(credential.user);
    return credential;
  }

  // Facebook Sign In
  async function signInWithFacebook() {
    const credential = await signInWithPopup(auth, facebookProvider);
    await establishBackendSession(credential.user);
    return credential;
  }

  // Apple Sign In
  async function signInWithApple() {
    const credential = await signInWithPopup(auth, appleProvider);
    await establishBackendSession(credential.user);
    return credential;
  }

  // Microsoft Sign In
  async function signInWithMicrosoft() {
    const credential = await signInWithPopup(auth, microsoftProvider);
    await establishBackendSession(credential.user);
    return credential;
  }

  // Logout
  async function logout() {
    const token = await auth.currentUser?.getIdToken();

    if (token) {
      await api.logout(token).catch(() => undefined);
    }

    return signOut(auth);
  }

  // Password Reset
  function resetPassword(email) {
    return sendPasswordResetEmail(auth, email);
  }

  // After a profile change (name, photo, email), reload the user so the header
  // and other components show the new details, and send the backend a fresh
  // token that carries them. A backend failure doesn't undo the change.
  const [, setUserVersion] = useState(0);
  const refreshUser = useCallback(async () => {
    const user = auth.currentUser;
    if (!user) return;
    await user.reload();
    setUserVersion((version) => version + 1);
    await establishBackendSession(user, true).catch(() => undefined);
  }, [establishBackendSession]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        if (user) {
          const usesPassword = user.providerData.some(provider => provider.providerId === "password");

          if (usesPassword && !user.emailVerified) {
            setCurrentUser(null);
            return;
          }

          await establishBackendSession(user);
          setCurrentUser(user);
        } else {
          setCurrentUser(null);
        }
      } catch (error) {
        console.error("Unable to establish backend session", error);
        setCurrentUser(null);
        await signOut(auth).catch(() => undefined);
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, [establishBackendSession]);

  const value = {
    currentUser,
    loading,
    signup,
    sendVerificationEmail,
    establishBackendSession,
    login,
    logout,
    signInWithGoogle,
    signInWithFacebook,
    signInWithApple,
    signInWithMicrosoft,
    resetPassword,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
