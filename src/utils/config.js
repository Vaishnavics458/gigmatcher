export const APP_NAME = process.env.REACT_APP_NAME || 'GigMatcher';
export const APP_VERSION = process.env.REACT_APP_VERSION || '1.0.0';

export const USER_TYPES = {
  WORKER: 'worker',
  CUSTOMER: 'customer',
  ADMIN: 'admin',
};

export const VERIFICATION_STATUS = {
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
};

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  WORKER_DASHBOARD: '/worker/dashboard',
  CUSTOMER_DASHBOARD: '/customer/dashboard',
  ADMIN_DASHBOARD: '/admin/dashboard',
};
