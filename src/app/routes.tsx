import { createBrowserRouter } from "react-router";
import Login from "./pages/Login";
import CashierDashboard from "./pages/CashierDashboard";
import InventoryControl from "./pages/InventoryControl";
import PromoterDashboard from "./pages/PromoterDashboard";
import DoorkeeperDashboard from "./pages/DoorkeeperDashboard";
import KitchenDashboard from "./pages/KitchenDashboard";
import AdminDashboardExpanded from "./pages/AdminDashboardExpanded";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Login />,
  },
  {
    path: "/cashier",
    element: <CashierDashboard />,
  },
  {
    path: "/inventory",
    element: <InventoryControl />,
  },
  {
    path: "/promoter",
    element: <PromoterDashboard />,
  },
  {
    path: "/doorkeeper",
    element: <DoorkeeperDashboard />,
  },
  {
    path: "/kitchen",
    element: <KitchenDashboard />,
  },
  {
    path: "/admin",
    element: <AdminDashboardExpanded />,
  },
]);
