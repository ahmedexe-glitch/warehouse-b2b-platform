import React from "react";
import { NavLink } from "react-router-dom";
import { LayoutDashboard, Users, Warehouse, X, LogOut } from "lucide-react";

const AdminSidebar = ({ onClose }) => {
  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userRole");
    window.location.href = "/";
  };

  const navItems = [
    { name: "Dashboard", icon: <LayoutDashboard className="h-5 w-5" />, to: "/admin" },
    { name: "Manage Users", icon: <Users className="h-5 w-5" />, to: "/admin/users" },
    { name: "Warehouses", icon: <Warehouse className="h-5 w-5" />, to: "/admin/warehouses" },
  ];

  return (
    <aside className="w-64 min-h-screen bg-[#1a1a2e] flex flex-col shadow-2xl relative">
      {/* Header */}
      <div className="flex items-center justify-between p-4 text-xl font-extrabold text-white border-b border-[#16213e]">
        <span>Admin Panel</span>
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

export default AdminSidebar;