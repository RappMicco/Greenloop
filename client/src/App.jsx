import { Routes, Route } from "react-router";
import ResidentLayout from "./components/resident/ResidentLayout";
import ResidentDashboard from "./pages/resident/ResidentDashboard";
import ResidentProfile from "./pages/resident/ResidentProfile";
import PickupRequests from "./pages/resident/PickupRequests";
import NewPickupRequest from "./pages/resident/NewPickupRequest";
import Leaderboard from "./pages/resident/Leaderboard";

import AdminLayout from "./pages/lguAdmin/AdminLayout";
import DashboardPage from "./pages/lguAdmin/Dashboard";
import PickupRequestsPage from "./pages/lguAdmin/PickupRequestsPage";
import CollectorsPage from "./pages/lguAdmin/CollectorsPage";
import TrucksPage from "./pages/lguAdmin/TrucksPage";
import DropOffPage from "./pages/lguAdmin/DropOffPage";
import AnalyticsPage from "./pages/lguAdmin/AnalyticsPage"; // ADDED
import AdminLeaderboardPage from "./pages/lguAdmin/AdminLeaderboardPage";

import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import VerifyEmailPage from "./pages/VerifyEmailPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import ResidentTestPage from "./pages/ResidentTestPage";
import AdminTestPage from "./pages/AdminTestPage";
import CollectorTestPage from "./pages/CollectorTestPage";
import RoleProtectedRoute from "./components/RoleProtectedRoute";
import AdminRegisterPage from "./pages/AdminRegisterPage";

import { CollectorLayout } from "./layouts/CollectorLayout";
import { CollectorDashboard } from "./pages/collector/CollectorDashboard";
import { CompletedRequest } from "./pages/collector/CompletedRequest";
import { CollectorPickupRequests } from "./pages/collector/CollectorPickupRequests";
import { Profile } from "./pages/collector/Profile";

export default function App() {
  return (
    <Routes>
        {/* PUBLIC ROUTES */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        {/* // For testing purposes, allow admin registration. */}
        <Route path="/admin-register" element={<AdminRegisterPage />} /> 

        {/* TEST ROUTES - REMOVE BEFORE PRODUCTION 
        <Route path="/resident-test" element={<RoleProtectedRoute allowedRoles={["resident"]}><ResidentTestPage /></RoleProtectedRoute>} />
        <Route path="/admin-test" element={<RoleProtectedRoute allowedRoles={["lgu"]}><AdminTestPage /></RoleProtectedRoute>} />
        <Route path="/collector-test" element={<RoleProtectedRoute allowedRoles={["collector"]}><CollectorTestPage /></RoleProtectedRoute>} /> */}

        {/* LGU ADMIN ROUTES */}
        <Route path="/admin" element={<RoleProtectedRoute allowedRoles={["lgu"]}><AdminLayout /></RoleProtectedRoute>}>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="pickups" element={<PickupRequestsPage />} />
          <Route path="collectors" element={<CollectorsPage />} />
          <Route path="trucks" element={<TrucksPage />} />
          <Route path="dropoff-areas" element={<DropOffPage />} />
          <Route path="analytics" element={<AnalyticsPage />} /> {/*Added */}
          <Route path="leaderboard" element={<AdminLeaderboardPage />} />
        </Route>

        {/* RESIDENT ROUTES */}
        <Route
          path="/resident/*"
          element={
            <RoleProtectedRoute allowedRoles={["resident"]}>
              <ResidentLayout>
                <Routes>
                  <Route path="dashboard" element={<ResidentDashboard />} />
                  <Route path="profile" element={<ResidentProfile />} />
                  <Route path="pickup-requests" element={<PickupRequests />} />
                  <Route path="new-pickup-request" element={<NewPickupRequest />} />
                  <Route path="leaderboard" element={<Leaderboard />} />
                </Routes>
              </ResidentLayout>
            </RoleProtectedRoute>
          }
        />

        {/* COLLECTOR ROUTES */}
        <Route path="/collector" element={
          <RoleProtectedRoute allowedRoles={["collector"]}>
            <CollectorLayout />
          </RoleProtectedRoute>
        }>
          <Route index element={<CollectorDashboard />} />
          <Route path="dashboard" element={<CollectorDashboard />} />
          <Route path="completed" element={<CompletedRequest />}/>
          <Route path="pickup-request" element={<CollectorPickupRequests />}/>
          <Route path="profile" element={<Profile />}/>
        </Route>
      </Routes>
  );
}
