import { createBrowserRouter, Navigate } from "react-router-dom";
import Root from "./pages/Root";
import Dashboard from "./pages/Dashboard";
import Activity from "./pages/Activity";
import Recap from "./pages/Recap";
import Sleep from "./pages/Sleep";
import Help from "./pages/Help";
import Auth from "./pages/Auth";
import Landing from "./pages/Landing";
import WeeklyProgress from "./pages/WeeklyProgress";
import MonthlyRecap from "./pages/MonthlyRecap";
import LiveTracker from "./pages/LiveTracker";
import HeartRateHistory from "./pages/HeartRateHistory";
import Profile from "./pages/Profile";
import AdminUsers from "./pages/AdminUsers";
import AuditLogs from "./pages/AuditLogs";
import { authApi } from "./api";

/**
 * Redirects unauthenticated users to /login.
 * Checks for the presence of a JWT access token in localStorage.
 */
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  if (!authApi.isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function RoleProtectedRoute({ 
  children, 
  requiredRole 
}: { 
  children: React.ReactNode, 
  requiredRole: string 
}) {
  if (!authApi.isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  
  const roles = authApi.getRoles();
  if (!roles.includes(requiredRole)) {
    // If not admin, redirect to dashboard or show an error
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
}

function GuestRoute({ children }: { children: React.ReactNode }) {
  if (authApi.isAuthenticated()) {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <GuestRoute>
        <Landing />
      </GuestRoute>
    ),
  },
  {
    path: "/login",
    element: (
      <GuestRoute>
        <Auth />
      </GuestRoute>
    ),
  },
  {
    path: "/register",
    element: (
      <GuestRoute>
        <Auth />
      </GuestRoute>
    ),
  },
  {
    path: "/dashboard",
    element: (
      <ProtectedRoute>
        <Root />
      </ProtectedRoute>
    ),
    children: [
      { index: true, Component: Dashboard },
      { path: "activity", Component: Activity },
      { path: "recap", Component: Recap },
      { path: "weekly", Component: WeeklyProgress },
      { path: "monthly", Component: MonthlyRecap },
      { path: "live-tracker", Component: LiveTracker },
      { path: "sleep", Component: Sleep },
      { path: "help", Component: Help },
      { path: "history", Component: HeartRateHistory },
      { path: "profile", Component: Profile },
      { 
        path: "admin/users", 
        element: (
          <RoleProtectedRoute requiredRole="admin">
            <AdminUsers />
          </RoleProtectedRoute>
        ) 
      },
      { 
        path: "admin/users/:id", 
        element: (
          <RoleProtectedRoute requiredRole="admin">
            <Profile />
          </RoleProtectedRoute>
        ) 
      },
      { 
        path: "admin/logs", 
        element: (
          <RoleProtectedRoute requiredRole="admin">
            <AuditLogs />
          </RoleProtectedRoute>
        ) 
      },
    ],
  },
  // Fallback redirect
  {
    path: "*",
    element: <Navigate to="/" replace />,
  }
]);