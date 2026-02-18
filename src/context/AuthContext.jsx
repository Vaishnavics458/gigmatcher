import React, { createContext, useState, useEffect } from 'react';
import { supabase } from '../services/api/supabase';
import {
  sendPhoneOTP,
  verifyPhoneOTP,
  sendEmailOTP,
  verifyEmailOTP,
  signOut as apiSignOut,
  getCurrentUserProfile,
} from '../services/api/auth.api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);

  // Check for existing session on mount
  useEffect(() => {
    checkSession();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.debug('Auth state changed:', { event, session });
      setSession(session);

      if (session?.user) {
        // Fetch user profile and enrich with customerId/workerId
        const enrichedUser = await enrichUserProfile(session.user);
        setUser(enrichedUser);

        const profile = await getCurrentUserProfile();
        setUserProfile(profile);
      } else {
        setUser(null);
        setUserProfile(null);
      }

      setLoading(false);
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const checkSession = async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      setSession(session);

      if (session?.user) {
        // Enrich user with customerId/workerId
        const enrichedUser = await enrichUserProfile(session.user);
        setUser(enrichedUser);

        const profile = await getCurrentUserProfile();
        setUserProfile(profile);
      } else {
        setUser(null);
        setUserProfile(null);
      }
    } catch (error) {
      console.error('Session check error:', error);
    } finally {
      setLoading(false);
    }
  };

  // NEW FUNCTION: Enrich user object with customerId or workerId
  const enrichUserProfile = async (authUser) => {
    try {
      // Check if user is a customer
      const { data: customerData, error: customerError } = await supabase
        .from('customers')
        .select('id')
        .eq('user_id', authUser.id)
        .single();

      if (customerData && !customerError) {
        return {
          ...authUser,
          customerId: customerData.id,
          type: 'customer',
        };
      }

      // Check if user is a worker
      const { data: workerData, error: workerError } = await supabase
        .from('workers')
        .select('id')
        .eq('user_id', authUser.id)
        .single();

      if (workerData && !workerError) {
        return {
          ...authUser,
          workerId: workerData.id,
          type: 'worker',
        };
      }

      // Return base user if no profile found
      return authUser;
    } catch (error) {
      console.error('Error enriching user profile:', error);
      return authUser;
    }
  };

  // Send OTP to phone
  const loginWithPhone = async (phone) => {
    setLoading(true);
    try {
      const result = await sendPhoneOTP(phone);
      setLoading(false);
      return result;
    } catch (error) {
      setLoading(false);
      return { success: false, error: error.message };
    }
  };

  // Verify phone OTP
  const verifyPhone = async (phone, otp) => {
    setLoading(true);
    try {
      const result = await verifyPhoneOTP(phone, otp);
      setLoading(false);
      return result;
    } catch (error) {
      setLoading(false);
      return { success: false, error: error.message };
    }
  };

  // Send OTP to email (fallback)
  const loginWithEmail = async (email) => {
    setLoading(true);
    try {
      const result = await sendEmailOTP(email);
      setLoading(false);
      return result;
    } catch (error) {
      setLoading(false);
      return { success: false, error: error.message };
    }
  };

  // Verify email OTP
  const verifyEmail = async (email, otp) => {
    setLoading(true);
    try {
      const result = await verifyEmailOTP(email, otp);
      setLoading(false);
      return result;
    } catch (error) {
      setLoading(false);
      return { success: false, error: error.message };
    }
  };

  // Sign out
  const logout = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      // Explicitly clear state
      setUser(null);
      setUserProfile(null);
      setSession(null);

      setLoading(false);
      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      setLoading(false);
      return { success: false, error: error.message };
    }
  };

  const value = {
    user,
    userProfile,
    session,
    loading,
    loginWithPhone,
    verifyPhone,
    loginWithEmail,
    verifyEmail,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
