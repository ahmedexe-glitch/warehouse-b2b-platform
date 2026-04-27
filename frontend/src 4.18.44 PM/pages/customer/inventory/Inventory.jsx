// src/pages/customer/Inventory.jsx
import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import {
  Package,
  Plus,
  Upload,
  Download,
  Edit,
  Trash2,
  AlertCircle,
  QrCode,
  CheckCircle,
} from "lucide-react";

const API = "http://localhost:5001/api/inventory";
const SOCKET_URL = "http://localhost:5001";

const Inventory = () => {
  const [inventory, setInventory] = useState([]);
  const [warehouseId, setWarehouseId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  /* =====================================================
     1. Extract warehouseId from URL (Fixed)
  ===================================================== */
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const id = params.get("warehouseId");
    if (id && id !== warehouseId) {
      setWarehouseId(id);
      setLoading(true); // Force reload when ID changes
    }
  }, [location.search, warehouseId]);

  /* =====================================================
     2. Setup Socket for Live Sync
  ===================================================== */
  useEffect(() => {
    if (!warehouseId) return;

    const socket = io(SOCKET_URL, {
      transports: ["websocket"],
      reconnectionAttempts: 5,
    });

    socket.emit("join-warehouse", warehouseId);

    socket.on("inventory:newItem", (item) => {
      if (item.warehouseId === warehouseId) {
        setInventory((prev) => [...prev, item]);
      }
    });

    socket.on("inventory:update", (updatedItem) => {
      if (updatedItem.warehouseId === warehouseId) {
        setInventory((prev) =>
          prev.map((i) => (i._id === updatedItem._id ? updatedItem : i))
        );
      }
    });

    socket.on("inventory:delete", ({ itemId }) => {
      setInventory((prev) => prev.filter((i) => i._id !== itemId));
    });

    return () => {
      socket.emit("leave-warehouse", warehouseId);
      socket.disconnect();
    };
  }, [warehouseId]);

  /* =====================================================
     3. Fetch Inventory (Fixed: Triggers on warehouseId change)
  ===================================================== */
  useEffect(() => {
    if (!warehouseId) {
      setLoading(false);
      return;
    }

    const fetchInventory = async () => {
      try {
        setLoading(true);
        setError("");
        const token = localStorage.getItem("authToken");
        if (!token) throw new Error("Authentication required.");

        const res = await axios.get(`${API}/${warehouseId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setInventory(res.data.items || []);
      } catch (err) {
        console.error("Fetch error:", err);
        setError(err.response?.data?.message || "Failed to load inventory");
      } finally {
        setLoading(false);
      }
    };

    fetchInventory();
  }, [warehouseId]); // Critical: Re-fetch when warehouseId changes

  /* =====================================================
     4. CRUD + CSV Actions
  ===================================================== */
  const handleAdd = () =>
    navigate(`/customer/inventory/add?warehouseId=${warehouseId}`);

  const handleEdit = (id) =>
    navigate(`/customer/inventory/edit/${id}?warehouseId=${warehouseId}`);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this item?")) return;
    try {
      const token = localStorage.getItem("authToken");
      await axios.delete(`${API}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setInventory((prev) => prev.filter((i) => i._id !== id));
    } catch (err) {
      alert("Delete failed: " + (err.response?.data?.message || err.message));
    }
  };

  const handleExport = async () => {
    if (!warehouseId) return alert("No warehouse selected.");
    try {
      const token = localStorage.getItem("authToken");
      const res = await axios.get(`${API}/export/${warehouseId}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = `inventory_${warehouseId}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Export failed: " + (err.response?.data?.message || err.message));
    }
  };

  const handleImportClick = () => {
    if (!warehouseId) return alert("Select a warehouse first.");
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file || !warehouseId) return;

    const token = localStorage.getItem("authToken");
    const formData = new FormData();
    formData.append("file", file);
    formData.append("warehouseId", warehouseId);

    try {
      setLoading(true);
      const res = await axios.post(`${API}/bulk-import`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      alert(`Imported ${res.data.created} of ${res.data.total} items`);
      // Refresh inventory
      const refresh = await axios.get(`${API}/${warehouseId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setInventory(refresh.data.items || []);
    } catch (err) {
      alert("Import failed: " + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  /* =====================================================
     5. UI States
  ===================================================== */
  if (!warehouseId) {
    return (
      <div className="p-6 bg-orange-50 border border-orange-200 rounded-xl text-orange-700 flex items-center gap-2 max-w-2xl mx-auto">
        <AlertCircle className="h-5 w-5" />
        Please select a warehouse to view inventory.
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#0d6efd] border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center gap-2 max-w-2xl mx-auto">
        <AlertCircle className="h-5 w-5" />
        {error}
      </div>
    );
  }

  /* =====================================================
     6. Render Inventory Table
  ===================================================== */
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <Package className="h-8 w-8 text-[#0d6efd]" />
          <h2 className="text-3xl font-bold text-gray-900">Manage Inventory</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold px-4 py-2.5 rounded-lg transition"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            onClick={handleImportClick}
            className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-bold px-4 py-2.5 rounded-lg transition"
          >
            <Upload className="h-4 w-4" />
            Import CSV
          </button>
          <input
            type="file"
            accept=".csv"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            onClick={handleAdd}
            className="flex items-center gap-2 bg-[#0d6efd] hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-lg transition"
          >
            <Plus className="h-4 w-4" />
            Add Item
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      {inventory.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 text-center">
          <Package className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 font-medium">No items in inventory.</p>
          <p className="text-sm text-gray-500 mt-1">Click "Add Item" to get started.</p>
        </div>
      ) : (
        <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Item Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Low Limit
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  QR Code
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {inventory.map((item) => {
                const isLow = item.quantity < item.lowStockThreshold;
                return (
                  <tr key={item._id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {item.itemName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {item.itemType}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {item.quantity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {item.lowStockThreshold}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          isLow
                            ? "bg-red-100 text-red-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {isLow ? (
                          <>
                            <AlertCircle className="h-3 w-3" />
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
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      {item.qrCode ? (
                        <img
                          src={item.qrCode}
                          alt="QR"
                          className="w-10 h-10 mx-auto border rounded"
                        />
                      ) : (
                        <span className="text-gray-400 text-xs">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(item._id)}
                          className="text-yellow-600 hover:text-yellow-800 font-medium flex items-center gap-1"
                        >
                          <Edit className="h-4 w-4" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(item._id)}
                          className="text-red-600 hover:text-red-800 font-medium flex items-center gap-1"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Inventory;