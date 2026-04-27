import React from "react";
import { NavLink } from "react-router-dom";
import {
  Warehouse,
  ClipboardCheck,
  UserCog,
  DollarSign,
  LayoutDashboard,
  BarChart2,
  Leaf, // 🌿 New Icon for Sustainability
  Package,
  Truck,
  CheckCircle,
  X,
  LogOut,
} from "lucide-react";

const OwnerSidebar = ({ onClose }) => {
  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userRole");
    window.location.href = "/";
  };

  const navItems = [
    { name: "Dashboard", icon: <LayoutDashboard className="h-5 w-5" />, to: "/owner" },
    { name: "Register Warehouse", icon: <Warehouse className="h-5 w-5" />, to: "/owner/registration-warehouse" },
    { name: "All Warehouses", icon: <Warehouse className="h-5 w-5" />, to: "/owner/all-warehouses" },
    { name: "Booking Requests", icon: <ClipboardCheck className="h-5 w-5" />, to: "/owner/booking-requests" },
    { name: "Inventory", icon: <Package className="h-5 w-5" />, to: "/owner/inventory" },
    { name: "Order Fulfillment", icon: <CheckCircle className="h-5 w-5" />, to: "/owner/order-fulfillment" },
    { name: "Shipments", icon: <Truck className="h-5 w-5" />, to: "/owner/shipments" },
    { name: "Service Offerings", icon: <DollarSign className="h-5 w-5" />, to: "/owner/service-offerings" },
    { name: "Analytics", icon: <BarChart2 className="h-5 w-5" />, to: "/owner/analytics" },

    // 🌿 New Sustainability Dashboard link
    {
      name: "Sustainability Dashboard",
      icon: <Leaf className="h-5 w-5 text-green-400" />,
      to: "/owner/sustainability",
    },

    { name: "Profile", icon: <UserCog className="h-5 w-5" />, to: "/owner/profile" },
  ];

  return (
    <aside className="w-64 min-h-screen bg-[#1a1a2e] flex flex-col shadow-2xl relative">
      {/* Header */}
      <div className="flex items-center justify-between p-4 text-xl font-extrabold text-white border-b border-[#16213e]">
        <span>Owner Panel</span>
        {onClose && (
          <button
            onClick={onClose}
            className="md:hidden text-white hover:text-[#0d6efd] focus:outline-none"
          >
            <X className="h-6 w-6" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item, index) => (
          <NavLink
            key={index}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 p-3 rounded-lg transition-all duration-200 font-medium ${
                isActive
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

export default OwnerSidebar;
