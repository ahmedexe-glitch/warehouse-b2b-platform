import React from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

// =========================
// Auth Pages
// =========================
import Login from "../auth/login/Login";
import Register from "../auth/register/Register";
import ResetPassword from "../auth/resetpassword/ResetPassword";
import GoogleCallback from "../auth/register/GoogleCallback"; // ✅ Fixed path

// =========================
// Layouts
// =========================
import AdminLayout from "../admin/Adminlayout";
import OwnerLayout from "../owner/OwnerLayout";
import CustomerLayout from "../customer/CustomerLayout";

// =========================
// Admin Pages
// =========================
import AdminDashboard from "../admin/admindashboard/AdminDashboard";
import Users from "../admin/users/Users";
import WareHouses from "../admin/warehouses/WareHouses";
import WarehouseDetails from "../admin/warehouses/WarehouseDetails";
import AdminInventory from "../admin/inventory/Inventory";

// =========================
// Owner Pages
// =========================
import OwnerDashboard from "../owner/ownerdashboard/OwnerDashboard";
import AllWarehouses from "../owner/allwarehouses/AllWarehouses";
import WarehouseRegistrationWizard from "../owner/registarationwizard/WarehouseRegistrationWizard";
import DocumentVerification from "../owner/documentverification/DocumentVerification";
import WarehouseProfile from "../owner/warehouseprofile/WarehouseProfile";
import ServiceOfferings from "../owner/serviceofferings/ServiceOfferings";
import OwnerInventory from "../owner/inventory/Inventory";
import BookingRequests from "../owner/bookingrequests/BookingRequests";
import OrderFulfillment from "../owner/OrderFulfillment";
import ShipmentManager from "../owner/ShipmentManager";
import AnalyticsDashboard from "../owner/AnalyticsDashboard";
import SustainabilityDashboard from "../owner/SustainabilityDashboard";
import AIDashboard from "../owner/AIDashboard";

// =========================
// Customer Pages
// =========================
import CustomerDashboard from "../customer/customerdashboard/CustomerDashboard";
import AllCustomerWarehouses from "../customer/AllWarehouses/AllCustomerWarehouses";
import ShipmentTracking from "../customer/ShipmentTracking";
import ShipmentList from "../customer/ShipmentList";
import CustomerInventory from "../customer/inventory/Inventory";
import CustomerBookings from "../customer/bookings/CustomerBookings";
import CustomerOrders from "../customer/CustomerOrders";
import SupportCenter from "../customer/SupportCenter";
import SecuritySettings from "../customer/SecuritySettings";
import PaymentPage from "../customer/payment/PaymentPage";
import PaymentSuccess from "../customer/payment/PaymentSuccess";
import SearchWarehouses from "../../../components/SearchWarehouses";

// =========================
// Shared Inventory Components
// =========================
import InventoryAdd from "../../../components/InventoryAdd";
import InventoryEdit from "../../../components/InventoryEdit";
import InventoryList from "../../../components/InventoryList";
import ErpSync from "../../../components/ErpSync";

// =========================
// Protected Route
// =========================
import ProtectedRoute from "./ProtectedRoute";

// =========================
// Router Configuration
// =========================
const router = createBrowserRouter([
  // =========================
  // Auth Routes
  // =========================
  { path: "/", element: <Login /> },
  { path: "/register", element: <Register /> },
  { path: "/reset-password", element: <ResetPassword /> },
  { path: "/auth/callback", element: <GoogleCallback /> }, // ✅ Added route

  // =========================
  // Admin Routes
  // =========================
  {
    path: "/admin",
    element: (
      <ProtectedRoute allowedRoles={["admin"]}>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <AdminDashboard /> },
      { path: "users", element: <Users /> },
      { path: "warehouses", element: <WareHouses /> },
      { path: "warehouse/:id", element: <WarehouseDetails /> },
      { path: "inventory", element: <AdminInventory /> },
    ],
  },

  // =========================
  // Owner Routes
  // =========================
  {
    path: "/owner",
    element: (
      <ProtectedRoute allowedRoles={["warehouse-owner"]}>
        <OwnerLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <OwnerDashboard /> },
      { path: "inventory", element: <OwnerInventory /> },
      { path: "booking-requests", element: <BookingRequests /> },
      { path: "registration-warehouse", element: <WarehouseRegistrationWizard /> },
      { path: "all-warehouses", element: <AllWarehouses /> },
      { path: "document-verification", element: <DocumentVerification /> },
      { path: "profile", element: <WarehouseProfile /> },
      { path: "service-offerings", element: <ServiceOfferings /> },
      { path: "order-fulfillment", element: <OrderFulfillment /> },
      { path: "shipments", element: <ShipmentManager /> },
      { path: "analytics", element: <AnalyticsDashboard /> },
      { path: "sustainability", element: <SustainabilityDashboard /> },
      { path: "ai-analytics", element: <AIDashboard /> },
    ],
  },

  // =========================
  // Customer Routes
  // =========================
  {
    path: "/customer",
    element: (
      <ProtectedRoute allowedRoles={["customer"]}>
        <CustomerLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <CustomerDashboard /> },
      { path: "all-warehouses-customer", element: <AllCustomerWarehouses /> },

      // Shipment Pages
      { path: "shipments", element: <ShipmentList /> },
      { path: "shipments/:orderId", element: <ShipmentTracking /> },
      { path: "search-warehouses", element: <SearchWarehouses /> },
      { path: "bookings", element: <CustomerBookings /> },
      { path: "inventory", element: <CustomerInventory /> },
      { path: "inventory/add", element: <InventoryAdd /> },
      { path: "inventory/List", element: <InventoryList /> },
      { path: "ErpSync", element: <ErpSync /> },


      { path: "inventory/edit/:itemId", element: <InventoryEdit /> },
      { path: "orders", element: <CustomerOrders /> },
      { path: "payment/:bookingId", element: <PaymentPage /> },
      { path: "payment-success", element: <PaymentSuccess /> },
      { path: "support", element: <SupportCenter /> },
      { path: "security", element: <SecuritySettings /> },
    ],
  },

  // =========================
  // 404 Route
  // =========================
  {
    path: "*",
    element: (
      <div className="min-h-screen flex items-center justify-center text-xl font-semibold text-gray-700">
        404 - Page Not Found
      </div>
    ),
  },
]);

function AppRoutes() {
  return <RouterProvider router={router} />;
}

export default AppRoutes;
