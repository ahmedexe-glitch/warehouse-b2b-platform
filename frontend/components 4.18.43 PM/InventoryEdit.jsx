import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

const API = "http://localhost:5001/api/inventory";

const InventoryEdit = () => {
  const { itemId } = useParams();
  const [formData, setFormData] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const res = await axios.get(`${API}/item/${itemId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setFormData(res.data.item);
      } catch (error) {
        alert("Error fetching item: " + (error.response?.data?.message || error.message));
      }
    };
    fetchItem();
  }, [itemId]);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("authToken");
      await axios.patch(`${API}/${itemId}`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Item updated successfully");
      navigate(`/customer/inventory?warehouseId=${formData.warehouseId}`);

    } catch (error) {
      alert("Error updating item: " + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Edit Item</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 max-w-md">
        <input name="itemName" value={formData.itemName || ""} onChange={handleChange} placeholder="Item Name" required className="border p-2 rounded" />
        <input name="itemType" value={formData.itemType || ""} onChange={handleChange} placeholder="Item Type" required className="border p-2 rounded" />
        <input name="quantity" type="number" value={formData.quantity || ""} onChange={handleChange} placeholder="Quantity" required className="border p-2 rounded" />
        <input name="lowStockThreshold" type="number" value={formData.lowStockThreshold || ""} onChange={handleChange} placeholder="Low Stock Threshold" className="border p-2 rounded" />
        <button type="submit" className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700">💾 Update</button>
      </form>
    </div>
  );
};

export default InventoryEdit;
