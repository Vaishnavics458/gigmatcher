import { supabase } from './supabase';

/*
 * Sign up with email and password (no email confirmation needed)
 */
export const signUpWithPassword = async (email, password) => {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: undefined,
      },
    });

    console.debug('signUp response:', { data, error });

    if (error) {
      console.error('Sign Up Error (supabase):', error);
      throw error;
    }

    const requiresConfirmation = !data?.session && !!data?.user;

    return {
      success: true,
      user: data?.user ?? null,
      session: data?.session ?? null,
      requiresConfirmation,
    };
  } catch (error) {
    console.error('Sign Up Error:', error);
    return { success: false, error: error?.message || String(error) };
  }
};

/**
 * Sign in with email and password
 */
export const signInWithPassword = async (email, password) => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    return { success: true, user: data.user, session: data.session };
  } catch (error) {
    console.error('Sign In Error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Send OTP to phone number
 * @param {string} phone - Phone number with country code (e.g., '+919876543210')
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export const sendPhoneOTP = async (phone) => {
  try {
    // Ensure phone has country code
    const formattedPhone = phone.startsWith('+91') ? phone : `+91${phone}`;

    const { data, error } = await supabase.auth.signInWithOtp({
      phone: formattedPhone,
      options: {
        channel: 'sms',
      },
    });

    if (error) throw error;

    return { success: true, data };
  } catch (error) {
    console.error('Send OTP Error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Verify phone OTP
 * @param {string} phone - Phone number
 * @param {string} token - 6-digit OTP
 * @returns {Promise<{success: boolean, user?: object, error?: string}>}
 */
export const verifyPhoneOTP = async (phone, token) => {
  try {
    const formattedPhone = phone.startsWith('+91') ? phone : `+91${phone}`;

    const { data, error } = await supabase.auth.verifyOtp({
      phone: formattedPhone,
      token,
      type: 'sms',
    });

    if (error) throw error;

    return { success: true, user: data.user, session: data.session };
  } catch (error) {
    console.error('Verify OTP Error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Send OTP to email (fallback)
 * @param {string} email
 */
export const sendEmailOTP = async (email) => {
  try {
    const { data, error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
      },
    });

    if (error) throw error;

    return { success: true, data };
  } catch (error) {
    console.error('Send Email OTP Error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Verify email OTP
 * @param {string} email
 * @param {string} token
 */
export const verifyEmailOTP = async (email, token) => {
  try {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    });

    if (error) throw error;

    return { success: true, user: data.user, session: data.session };
  } catch (error) {
    console.error('Verify Email OTP Error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Sign out current user
 */
export const signOut = async () => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error('Sign Out Error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get current session
 */
export const getSession = async () => {
  try {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();
    if (error) throw error;
    return session;
  } catch (error) {
    console.error('Get Session Error:', error);
    return null;
  }
};

/**
 * Get current user from database (with full profile)
 */
export const getCurrentUserProfile = async () => {
  try {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError) throw authError;
    if (!user) return null;

    // Get user profile from users table
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError && profileError.code !== 'PGRST116') {
      // PGRST116 = not found
      throw profileError;
    }

    return userProfile;
  } catch (error) {
    console.error('Get User Profile Error:', error);
    return null;
  }
};

/**
 * Create user profile in database after auth
 * @param {object} userData - {name, phone, email, type}
 */
export const createUserProfile = async (userData, opts = {}) => {
  try {
    const userId = opts.userId;

    // If caller provided a userId explicitly, use it (useful for server-side flows)
    if (!userId) {
      // Check for an active session first — do not call getUser() if no session.
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();
      if (sessionError) {
        console.error('createUserProfile - getSession error:', sessionError);
        return {
          success: false,
          error: sessionError.message || String(sessionError),
        };
      }
      if (!session || !session.user) {
        const msg =
          'No active auth session; cannot create profile client-side.';
        console.warn('createUserProfile:', msg);
        return { success: false, error: msg };
      }
      // safe to get user or use session.user.id:
      const authUser = session.user;
      // build insert payload below using authUser.id
    }

    const insertPayload = {
      id: userId ?? authUser.id,
      phone: userData.phone,
      email: userData.email || null,
      name: userData.name,
      type: userData.type,
    };

    console.debug('createUserProfile payload:', insertPayload);

    const { data, error } = await supabase
      .from('users')
      .insert([insertPayload])
      .select()
      .single();

    if (error) {
      console.error('Create User Profile DB Error:', error);
      throw error;
    }

    return { success: true, user: data };
  } catch (error) {
    console.error('Create User Profile Error:', error);
    return { success: false, error: error?.message || String(error) };
  }
};
