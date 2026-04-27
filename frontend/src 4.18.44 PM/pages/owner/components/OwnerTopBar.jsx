import React from "react";
import { LogOut, Menu } from "lucide-react";

const OwnerTopbar = ({ onToggleSidebar }) => {
  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userRole");
    window.location.href = "/";
  };

  return (
    <header className="h-16 flex items-center justify-between bg-[#0d6efd] px-6 shadow-lg">
      <div className="flex items-center gap-3">
        {/* Mobile Menu Toggle */}
        <button
          onClick={onToggleSidebar}
          className="md:hidden text-white hover:text-gray-200"
        >
          <Menu className="h-6 w-6" />
        </button>
        <h2 className="text-xl font-bold text-white">Owner Dashboard</h2>
      </div>

      {/* Logout Button */}
      <button
        onClick={handleLogout}
        className="flex items-center gap-2 bg-white text-[#0d6efd] hover:bg-gray-100 px-5 py-2 rounded-full font-semibold transition-all shadow-md"
      >
        <LogOut className="h-5 w-5" />
        Logout
      </button>
    </header>
  );
};

export default OwnerTopbar;