import { createBrowserRouter, Navigate } from "react-router-dom";
import Root from "./pages/Root";
import Dashboard from "./pages/Dashboard";
import Activity from "./pages/Activity";
import Recap from "./pages/Recap";
import Sleep from "./pages/Sleep";
import Help from "./pages/Help";
import Login from "./pages/Login";
import Register from "./pages/Register";
import WeeklyProgress from "./pages/WeeklyProgress";
import MonthlyRecap from "./pages/MonthlyRecap";
import LiveTracker from "./pages/LiveTracker";
import HeartRateHistory from "./pages/HeartRateHistory";
import Profile from "./pages/Profile";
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

function GuestRoute({ children }: { children: React.ReactNode }) {
  if (authApi.isAuthenticated()) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

export const router = createBrowserRouter([
  {
    path: "/login",
    element: (
      <GuestRoute>
        <Login />
      </GuestRoute>
    ),
  },
  {
    path: "/register",
    element: (
      <GuestRoute>
        <Register />
      </GuestRoute>
    ),
  },
  {
    path: "/",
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
    ],
  },
]);