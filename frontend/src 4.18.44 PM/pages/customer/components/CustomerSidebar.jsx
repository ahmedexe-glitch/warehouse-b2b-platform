import React from "react";
import { NavLink } from "react-router-dom";
import {
  ShoppingBag,
  History,
  Package,
  ClipboardList,
  Home,
  LogOut,
  Truck,
  LifeBuoy, // 🆕 Support icon
  Shield, // 🆕 Security icon
} from "lucide-react";

const CustomerSidebar = () => {
  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userRole");
    window.location.href = "/";
  };

  // ✅ Get warehouseId from localStorage (if available)
  const warehouseId =
    localStorage.getItem("selectedWarehouseId") ||
    "6903225d9ba30c9c1e86870f";

  const navItems = [
    { name: "Dashboard", icon: <Home className="h-5 w-5" />, to: "/customer" },
    {
      name: "Approved Warehouses",
      icon: <ShoppingBag className="h-5 w-5" />,
      to: "/customer/all-warehouses-customer",
    },
    {
      name: "My Bookings",
      icon: <History className="h-5 w-5" />,
      to: "/customer/bookings",
    },
    {
      name: "My Orders",
      icon: <ClipboardList className="h-5 w-5" />,
      to: "/customer/orders",
    },
    // ✅ Fixed Inventory link with warehouseId query param
    {
      name: "Inventory",
      icon: <Package className="h-5 w-5" />,
      to: `/customer/inventory?warehouseId=${warehouseId}`,
    },
    {
      name: "Track Shipments",
      icon: <Truck className="h-5 w-5" />,
      to: "/customer/shipments",
    },
    // 🆕 Support Center Link
    {
      name: "Support Center",
      icon: <LifeBuoy className="h-5 w-5" />,
      to: "/customer/support",
    },
    // 🆕 Security Settings Link
    {
      name: "Security Settings",
      icon: <Shield className="h-5 w-5" />,
      to: "/customer/security", // ✅ Correct path
    },
  ];

  return (
    <aside className="w-64 min-h-screen bg-[#1a1a2e] flex flex-col shadow-2xl">
      {/* Header */}
      <div className="p-4 text-xl font-extrabold text-white border-b border-[#16213e]">
        Customer Panel
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item, index) => (
          <NavLink
            key={index}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 p-3 rounded-lg transition-all duration-200 font-medium ${isActive
                ? "bg-[#0d6efd] text-white shadow-lg"
                : "text-gray-300 hover:bg-[#16213e] hover:text-white"
              }`
            }
            end
          >
            {item.icon}
            {item.name}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-[#16213e]">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 bg-red-500 hover:bg-orange-600 text-white py-2.5 rounded-lg font-bold transition-all shadow-md"
        >
          <LogOut className="h-5 w-5" />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default CustomerSidebar;
