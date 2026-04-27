// frontend/src/pages/owner/inventory/Inventory.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { Package, AlertCircle, CheckCircle, Warehouse, AlertTriangle } from "lucide-react";

const API = "http://localhost:5001/api/inventory";

const Inventory = () => {
  const [warehouses, setWarehouses] = useState([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState("");
  const [inventory, setInventory] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch owner warehouses
  useEffect(() => {
    const fetchWarehouses = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const userData = JSON.parse(localStorage.getItem("userData") || "{}");
        const ownerId = userData.id;

        if (!ownerId) throw new Error("User ID not found.");

        const res = await axios.get(
          `http://localhost:5001/b2bWharehouse/warehouses/getwarehousesbyowner/${ownerId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const approved = (res.data.warehouses || []).filter(w => w.regStatus === "Approved");
        setWarehouses(approved);
        if (approved.length > 0) setSelectedWarehouse(approved[0]._id);
      } catch (err) {
        console.error("Error fetching warehouses:", err);
        setError("Failed to load warehouses.");
      }
    };
    fetchWarehouses();
  }, []);

  // Fetch inventory for selected warehouse
  useEffect(() => {
    if (!selectedWarehouse) return;

    const fetchInventory = async () => {
      try {
        setLoading(true);
        setError("");
        const token = localStorage.getItem("authToken");
        const res = await axios.get(`${API}/${selectedWarehouse}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setInventory(res.data.items || []);
      } catch (err) {
        setError(err.response?.data?.message || "Error fetching inventory");
      } finally {
        setLoading(false);
      }
    };
    fetchInventory();
  }, [selectedWarehouse]);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-[#0d6efd] border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center gap-2">
        <AlertCircle className="h-5 w-5" />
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
          <h2 className="text-3xl font-bold text-gray-900">Warehouse Inventory</h2>
        </div>
        <div className="text-sm text-gray-500">
          Owner > Inventory
        </div>
      </div>

      {/* Warehouse Selector */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <label className="text-sm font-semibold text-gray-700">Select Warehouse:</label>
          <select
            value={selectedWarehouse}
            onChange={(e) => setSelectedWarehouse(e.target.value)}
            className="px-4 py-2.5 border border-gray-300 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0d6efd] focus:border-transparent transition"
          >
            <option value="" disabled>Select a warehouse</option>
            {warehouses.map((w) => (
              <option key={w._id} value={w._id}>
                {w.warehouseName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Inventory Table */}
      {!selectedWarehouse ? (
        <div className="bg-white p-12 rounded-xl shadow-sm text-center border border-gray-200">
          <Warehouse className="h-16 w-16 mx-auto mb-4 text-gray-300" />
          <p className="text-lg text-gray-600">Please select a warehouse to view inventory.</p>
        </div>
      ) : inventory.length === 0 ? (
        <div className="bg-orange-50 border-l-4 border-orange-500 text-orange-800 p-6 rounded-r-lg flex items-center gap-3">
          <AlertTriangle className="h-6 w-6 text-orange-600 flex-shrink-0" />
          <p className="font-medium">No items found in this warehouse.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-[#0d6efd] text-white">
                <tr>
                  <th className="px-5 py-3 text-left text-sm font-semibold">Item Name</th>
                  <th className="px-5 py-3 text-left text-sm font-semibold">Type</th>
                  <th className="px-5 py-3 text-left text-sm font-semibold">Quantity</th>
                  <th className="px-5 py-3 text-left text-sm font-semibold">Low Limit</th>
                  <th className="px-5 py-3 text-left text-sm font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {inventory.map((item) => {
                  const isLow = item.quantity < item.lowStockThreshold;
                  return (
                    <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-4 text-sm font-medium text-gray-900">
                        {item.itemName}
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600">{item.itemType}</td>
                      <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                        {item.quantity}
                      </td>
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

export default Inventory;