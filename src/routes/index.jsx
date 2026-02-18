import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ROUTES, USER_TYPES } from '../utils/config';

// Public pages
import LandingPage from '../pages/public/LandingPage/LandingPage';
import SimpleLoginPage from '../pages/public/LoginPage/SimpleLoginPage';
import SimpleRegisterPage from '../pages/public/RegisterPage/SimpleRegisterPage';

// Worker pages
import ProfilePage from '../pages/worker/ProfilePage/ProfilePage';
import WorkerOnboarding from '../pages/worker/WorkerOnboarding/WorkerOnboarding';
import WorkerDashboard from '../pages/worker/WorkerDashboard/WorkerDashboard';
import JobDetailsPage from '../pages/worker/JobDetailsPage/JobDetailsPage';
import JobsPage from '../pages/worker/JobsPage/JobsPage';

// Customer pages
import CustomerDashboard from '../pages/customer/CustomerDashboard/CustomerDashboard';
import PostJobPage from '../pages/customer/PostJobPage/PostJobPage';
import CustomerJobDetailsPage from '../pages/customer/CustomerJobDetailsPage/CustomerJobDetailsPage';
import PaymentPage from '../pages/customer/PaymentPage/PaymentPage';
import EarningsPage from '../pages/worker/EarningsPage/EarningsPage';

// Protected route component
import ProtectedRoute from '../components/auth/ProtectedRoute/ProtectedRoute';

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path={ROUTES.HOME} element={<LandingPage />} />
        <Route path={ROUTES.LOGIN} element={<SimpleLoginPage />} />
        <Route path={ROUTES.REGISTER} element={<SimpleRegisterPage />} />

        {/* Worker routes */}
        <Route
          path="/worker/onboarding"
          element={
            <ProtectedRoute allowedRoles={[USER_TYPES.WORKER]}>
              <WorkerOnboarding />
            </ProtectedRoute>
          }
        />

        <Route
          path="/worker/dashboard"
          element={
            <ProtectedRoute allowedRoles={[USER_TYPES.WORKER]}>
              <WorkerDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/worker/jobs/:jobId"
          element={
            <ProtectedRoute allowedRoles={[USER_TYPES.WORKER]}>
              <JobDetailsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/worker/jobs"
          element={
            <ProtectedRoute allowedRoles={[USER_TYPES.WORKER]}>
              <JobsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/worker/profile"
          element={
            <ProtectedRoute allowedRoles={[USER_TYPES.WORKER]}>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        {/* Customer routes */}
        <Route
          path="/customer/dashboard"
          element={
            <ProtectedRoute allowedRoles={[USER_TYPES.CUSTOMER]}>
              <CustomerDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/post-job"
          element={
            <ProtectedRoute allowedRoles={[USER_TYPES.CUSTOMER]}>
              <PostJobPage />
            </ProtectedRoute>
          }
        />

        {/* UPDATED: Customer Job Details Route */}
        <Route
          path="/customer/jobs/:jobId"
          element={
            <ProtectedRoute allowedRoles={[USER_TYPES.CUSTOMER]}>
              <CustomerJobDetailsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/payment/:jobId"
          element={
            <ProtectedRoute allowedRoles={[USER_TYPES.CUSTOMER]}>
              <PaymentPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/worker/earnings"
          element={
            <ProtectedRoute allowedRoles={[USER_TYPES.WORKER]}>
              <EarningsPage />
            </ProtectedRoute>
          }
        />

        {/* Catch all */}
        <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
