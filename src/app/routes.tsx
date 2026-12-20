import { createBrowserRouter } from "react-router";
import ProtectedRoute from "./components/ProtectedRoute";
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
    element: <ProtectedRoute allowedRoles={["cashier", "admin"]} />,
    children: [
      {
        path: "/cashier",
        element: <CashierDashboard />,
      },
      {
        path: "/inventory",
        element: <InventoryControl />,
      },
    ],
  },
  {
    element: (
      <ProtectedRoute allowedRoles={["promoter", "jefe-de-sala", "admin"]} />
    ),
    children: [
      {
        path: "/promoter",
        element: <PromoterDashboard />,
      },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={["doorkeeper", "admin"]} />,
    children: [
      {
        path: "/doorkeeper",
        element: <DoorkeeperDashboard />,
      },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={["kitchen", "admin"]} />,
    children: [
      {
        path: "/kitchen",
        element: <KitchenDashboard />,
      },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={["admin"]} />,
    children: [
      {
        path: "/admin",
        element: <AdminDashboardExpanded />,
      },
    ],
  },
]);
