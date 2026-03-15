import { createBrowserRouter } from "react-router";
import Root from "./pages/Root";
import Dashboard from "./pages/Dashboard";
import Activity from "./pages/Activity";
import Recap from "./pages/Recap";
import Sleep from "./pages/Sleep";
import Help from "./pages/Help";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Dashboard },
      { path: "activity", Component: Activity },
      { path: "recap", Component: Recap },
      { path: "sleep", Component: Sleep },
      { path: "help", Component: Help },
    ],
  },
]);
