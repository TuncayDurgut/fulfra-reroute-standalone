/**
 * AuthContext - Central authentication state management
 * Handles Supabase session, user profile, role-based access
 */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { supabase } from '../services/supabase';
import authService from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);       // Supabase auth user
  const [profile, setProfile] = useState(null);  // profiles table data
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Fetch profile from Supabase profiles table
  const fetchProfile = useCallback(async (userId) => {
    try {
      const profileData = await authService.getProfile(userId);
      setProfile(profileData);
      return profileData;
    } catch (error) {
      console.warn('Profile fetch failed:', error.message);
      // Profile might not exist yet for new users
      setProfile(null);
      return null;
    }
  }, []);

  // Initialize auth state
  useEffect(() => {
    let mounted = true;

    async function initAuth() {
      try {
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        if (mounted && currentSession) {
          setSession(currentSession);
          setUser(currentSession.user);
          await fetchProfile(currentSession.user.id);
        }
      } catch (error) {
        console.error('Auth init error:', error);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    initAuth();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        if (!mounted) return;

        setSession(newSession);
        setUser(newSession?.user ?? null);

        if (newSession?.user) {
          await fetchProfile(newSession.user.id);
        } else {
          setProfile(null);
        }

        // Handle specific events
        switch (event) {
          case 'SIGNED_IN':
            // Don't navigate here - let the login page handle it
            break;
          case 'SIGNED_OUT':
            setProfile(null);
            navigate('/login');
            break;
          case 'TOKEN_REFRESHED':
            // Session refreshed silently
            break;
          case 'PASSWORD_RECOVERY':
            navigate('/auth/callback?type=recovery');
            break;
        }
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile, navigate]);

  // Login with email/password
  const login = async (email, password) => {
    try {
      const data = await authService.signInWithEmail(email, password);
      toast.success('Erfolgreich angemeldet!');
      return data;
    } catch (error) {
      const msg = error.message === 'Invalid login credentials'
        ? 'Ungültige Anmeldedaten. Bitte überprüfen Sie E-Mail und Passwort.'
        : error.message;
      toast.error(msg);
      throw error;
    }
  };

  // Register with email/password
  const register = async (email, password, metadata = {}) => {
    try {
      const data = await authService.signUpWithEmail(email, password, metadata);
      if (data.user && !data.session) {
        toast.success('Registrierung erfolgreich! Bitte bestätigen Sie Ihre E-Mail.');
      } else {
        toast.success('Willkommen bei Fulfra!');
      }
      return data;
    } catch (error) {
      toast.error(error.message || 'Registrierung fehlgeschlagen.');
      throw error;
    }
  };

  // OAuth login
  const loginWithGitHub = async () => {
    try {
      await authService.signInWithGitHub();
    } catch (error) {
      toast.error('GitHub-Anmeldung fehlgeschlagen.');
      throw error;
    }
  };

  const loginWithGoogle = async () => {
    try {
      await authService.signInWithGoogle();
    } catch (error) {
      toast.error('Google-Anmeldung fehlgeschlagen.');
      throw error;
    }
  };

  // Logout
  const logout = async () => {
    try {
      await authService.signOut();
      toast.success('Erfolgreich abgemeldet.');
    } catch (error) {
      toast.error('Abmeldung fehlgeschlagen.');
      throw error;
    }
  };

  // Reset password
  const resetPassword = async (email) => {
    try {
      await authService.resetPassword(email);
      toast.success('Passwort-Reset-E-Mail gesendet. Bitte überprüfen Sie Ihren Posteingang.');
    } catch (error) {
      toast.error(error.message || 'Passwort-Reset fehlgeschlagen.');
      throw error;
    }
  };

  // Update profile
  const updateProfile = async (updates) => {
    if (!user) throw new Error('Not authenticated');
    try {
      const updated = await authService.updateProfile(user.id, updates);
      setProfile(updated);
      toast.success('Profil aktualisiert.');
      return updated;
    } catch (error) {
      toast.error('Profil-Update fehlgeschlagen.');
      throw error;
    }
  };

  // Role checks
  const isAdmin = profile?.role === 'admin';
  const isUser = profile?.role === 'user';
  const isAuthenticated = !!session && !!user;

  const value = {
    user,
    profile,
    session,
    loading,
    isAuthenticated,
    isAdmin,
    isUser,
    login,
    register,
    loginWithGitHub,
    loginWithGoogle,
    logout,
    resetPassword,
    updateProfile,
    fetchProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
