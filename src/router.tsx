import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Bookings from "./pages/Bookings";
import Stations from "./pages/Stations";
import GameTypes from "./pages/GameTypes";
import Payments from "./pages/Payments";
import OfflineEntries from "./pages/OfflineEntries";
import Shifts from "./pages/Shifts";
import Users from "./pages/Users";
import Roles from "./pages/Roles";
import Coupons from "./pages/Coupons";
import Memberships from "./pages/Memberships";
import PriceRules from "./pages/PriceRules";
import AuditEvents from "./pages/AuditEvents";

export const router = createBrowserRouter([
  { path: "/login", element: <Login /> },
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: "dashboard", element: <Dashboard /> },
      { path: "bookings", element: <Bookings /> },
      { path: "stations", element: <Stations /> },
      { path: "game-types", element: <GameTypes /> },
      { path: "payments", element: <Payments /> },
      { path: "offline-entries", element: <OfflineEntries /> },
      { path: "shifts", element: <Shifts /> },
      { path: "users", element: <Users /> },
      { path: "roles", element: <Roles /> },
      { path: "coupons", element: <Coupons /> },
      { path: "memberships", element: <Memberships /> },
      { path: "price-rules", element: <PriceRules /> },
      { path: "audit-events", element: <AuditEvents /> },
    ],
  },
]);
