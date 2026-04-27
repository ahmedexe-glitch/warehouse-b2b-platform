import React from "react";
import { LogOut } from "lucide-react";

const CustomerTopbar = () => {
  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userRole");
    window.location.href = "/";
  };

  return (
    <header className="h-16 flex items-center justify-between bg-[#0d6efd] px-6 shadow-lg">
      <div className="flex items-center gap-3">
        <h2 className="text-xl font-bold text-white">Customer Dashboard</h2>
      </div>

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

export default CustomerTopbar;