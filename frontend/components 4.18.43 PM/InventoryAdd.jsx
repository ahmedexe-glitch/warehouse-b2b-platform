// frontend/src/components/InventoryAdd.jsx (ENHANCED)
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useSearchParams } from "react-router-dom";

const API = "http://localhost:5001/api/inventory";
const WAREHOUSE_API = "http://localhost:5001/b2bWharehouse/warehouses";

const InventoryAdd = () => {
  const [formData, setFormData] = useState({
    itemName: "",
    itemType: "",
    quantity: "",
    lowStockThreshold: "",
  });
  const [warehouseId, setWarehouseId] = useState("");
  const [warehouseName, setWarehouseName] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // LOGIC REMAINS THE SAME...
  useEffect(() => {
    const id = searchParams.get("warehouseId");
    if (id) setWarehouseId(id);
  }, [searchParams]);

  useEffect(() => {
    const fetchWarehouse = async () => {
      if (!warehouseId) {
        setLoading(false);
        return;
      }
      try {
        const token = localStorage.getItem("authToken");
        const res = await axios.get(
          `${WAREHOUSE_API}/getwarehousebyid/${warehouseId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const wh = res.data?.warehouse || res.data;
        setWarehouseName(wh?.warehouseName || "Unknown Warehouse");
      } catch (err) {
        console.warn("⚠️ Could not fetch warehouse name:", err.message);
        setWarehouseName("Unknown Warehouse");
      } finally {
        setLoading(false);
      }
    };
    fetchWarehouse();
  }, [warehouseId]);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("authToken");
      if (!warehouseId) throw new Error("Warehouse ID missing!");
      const payload = { ...formData, warehouseId };

      const res = await axios.post(`${API}/add`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("✅ Item added:", res.data);
      alert(`✅ Item added successfully to ${warehouseName}!`);
      // Use navigate with replace to prevent going back to the form with back button
      navigate(`/customer/inventory?warehouseId=${warehouseId}`, { replace: true }); 
    } catch (error) {
      console.error("❌ Add item error:", error);
      alert("Error adding item: " + (error.response?.data?.message || error.message));
    }
  };

  if (loading) return <p className="p-6 text-xl text-blue-600 font-semibold">Loading warehouse details...</p>;

  return (
    <div className="max-w-xl mx-auto p-6 bg-white rounded-xl shadow-2xl border-t-4 border-blue-500 my-8">
      <h2 className="text-3xl font-bold mb-4 text-gray-800">📦 Add New Inventory Item</h2>
      <p className="text-lg text-gray-600 mb-6 border-b pb-4">
        <span className="font-semibold text-blue-700">Warehouse:</span>{" "}
        <strong className="text-blue-700">{warehouseName || "Unknown"}</strong>
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col space-y-5">
        <input
          name="itemName"
          value={formData.itemName}
          onChange={handleChange}
          placeholder="Item Name (e.g., Pallet Racks, Forklift Battery)"
          required
          className="border border-gray-300 p-3 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition"
        />
        <input
          name="itemType"
          value={formData.itemType}
          onChange={handleChange}
          placeholder="Item Type (e.g., Equipment, Consumable, Raw Material)"
          required
          className="border border-gray-300 p-3 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition"
        />
        <input
          name="quantity"
          type="number"
          value={formData.quantity}
          onChange={handleChange}
          placeholder="Current Quantity (must be a number)"
          required
          min="1"
          className="border border-gray-300 p-3 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition"
        />
        <input
          name="lowStockThreshold"
          type="number"
          value={formData.lowStockThreshold}
          onChange={handleChange}
          placeholder="Low Stock Alert Threshold (e.g., 50 units)"
          className="border border-gray-300 p-3 rounded-lg focus:ring-red-500 focus:border-red-500 transition"
        />

        <button
          type="submit"
          className="bg-blue-600 text-white font-semibold p-3 rounded-lg hover:bg-blue-700 transition transform hover:scale-[1.01] shadow-md mt-4"
        >
          ➕ Add Item to Inventory
        </button>
      </form>
    </div>
  );
};

export default InventoryAdd;