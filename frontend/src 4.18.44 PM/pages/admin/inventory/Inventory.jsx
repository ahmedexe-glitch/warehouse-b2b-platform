// frontend/src/pages/admin/inventory/Inventory.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { Package, AlertTriangle, CheckCircle, Trash2 } from "lucide-react";

const API = "http://localhost:5001/api/inventory";

const AdminInventory = () => {
  const [inventory, setInventory] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState("all");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  // Fetch warehouses
  useEffect(() => {
    const fetchWarehouses = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const res = await axios.get("http://localhost:5001/api/warehouse/all", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setWarehouses(res.data.warehouses || []);
      } catch (err) {
        console.error("Error fetching warehouses:", err);
        setError("Failed to load warehouses.");
      }
    };
    fetchWarehouses();
  }, []);

  // Fetch inventory
  useEffect(() => {
    const fetchInventory = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("authToken");
        if (!token) throw new Error("No token found. Please log in again.");

        const url = selectedWarehouse === "all" ? `${API}/all` : `${API}/${selectedWarehouse}`;
        const res = await axios.get(url, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setInventory(res.data.items || []);
      } catch (err) {
        console.error("Error fetching inventory:", err);
        setError(err.response?.data?.message || "Error fetching inventory");
      } finally {
        setLoading(false);
      }
    };

    fetchInventory();
  }, [selectedWarehouse]);

  // Remove inventory item
  const handleRemoveItem = async (itemId) => {
    if (!window.confirm("Are you sure you want to remove this inventory item?")) return;

    try {
      setDeletingId(itemId);
      const token = localStorage.getItem("authToken");
      await axios.delete(`${API}/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setInventory((prev) => prev.filter((item) => item._id !== itemId));
    } catch (err) {
      console.error("Error deleting item:", err);
      alert(err.response?.data?.message || "Failed to remove item");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-[#0d6efd] border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Package className="h-8 w-8 text-[#0d6efd]" />
          <h2 className="text-3xl font-bold text-gray-900">Inventory Management</h2>
        </div>
        <div className="text-sm text-gray-500">
          Admin > Inventory
        </div>
      </div>

      {/* Warehouse Filter */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <label className="text-sm font-semibold text-gray-700">Filter by Warehouse:</label>
          <select
            value={selectedWarehouse}
            onChange={(e) => setSelectedWarehouse(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0d6efd] focus:border-transparent transition"
          >
            <option value="all">All Warehouses</option>
            {warehouses.map((w) => (
              <option key={w._id} value={w._id}>
                {w.warehouseName || "Unnamed Warehouse"}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Inventory Table */}
      {inventory.length === 0 ? (
        <div className="bg-white p-12 rounded-xl shadow-sm text-center text-gray-500">
          <Package className="h-16 w-16 mx-auto mb-3 text-gray-300" />
          <p className="text-lg">No inventory items found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-[#0d6efd] text-white">
                <tr>
                  <th className="px-5 py-3 text-left text-sm font-semibold">Warehouse</th>
                  <th className="px-5 py-3 text-left text-sm font-semibold">Item Name</th>
                  <th className="px-5 py-3 text-left text-sm font-semibold">Type</th>
                  <th className="px-5 py-3 text-left text-sm font-semibold">Quantity</th>
                  <th className="px-5 py-3 text-left text-sm font-semibold">Low Limit</th>
                  <th className="px-5 py-3 text-left text-sm font-semibold">Status</th>
                  <th className="px-5 py-3 text-left text-sm font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {inventory.map((item) => {
                  const isLow = item.quantity < item.lowStockThreshold;
                  const warehouseName = item.warehouseId?.warehouseName || "Unknown";
                  return (
                    <tr
                      key={item._id}
                      className="hover:bg-gray-50 transition-colors duration-150"
                    >
                      <td className="px-5 py-4 text-sm text-gray-700">{warehouseName}</td>
                      <td className="px-5 py-4 text-sm font-medium text-gray-900">{item.itemName}</td>
                      <td className="px-5 py-4 text-sm text-gray-600">{item.itemType}</td>
                      <td className="px-5 py-4 text-sm font-semibold text-gray-800">{item.quantity}</td>
                      <td className="px-5 py-4 text-sm text-gray-600">{item.lowStockThreshold}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                            isLow
                              ? "bg-red-100 text-red-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {isLow ? (
                            <>
                              <AlertTriangle className="h-3 w-3" />
                              Low Stock
                            </>
                          ) : (
                            <>
                              <CheckCircle className="h-3 w-3" />
                              OK
                            </>
                          )}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => handleRemoveItem(item._id)}
                          disabled={deletingId === item._id}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-500 hover:bg-orange-600 text-white text-xs font-medium rounded-md transition disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {deletingId === item._id ? "Removing..." : "Remove"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminInventory;