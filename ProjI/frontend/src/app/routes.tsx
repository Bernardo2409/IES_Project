import { createBrowserRouter } from "react-router";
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

export const router = createBrowserRouter([
  {
    path: "/login",
    Component: Login,
  },
  {
    path: "/register",
    Component: Register,
  },
  {
    path: "/",
    Component: Root,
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
    ],
  },
]);