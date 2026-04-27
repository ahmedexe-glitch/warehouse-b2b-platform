// frontend/src/pages/owner/ShipmentManager.jsx
import React, { useEffect, useState } from "react";
import api from "../../services/api";
import {
  Truck,
  Package,
  Weight,
  FileCheck,
  CheckCircle,
  AlertCircle,
  Hash,
  User,
} from "lucide-react";

const ShipmentManager = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState("");
  const [form, setForm] = useState({
    carrier: "TCS",
    serviceType: "standard",
    weight: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setError("");
      const { data } = await api.get("/orders/owner");
      const filtered = (data || []).filter(
        (o) =>
          o.status === "pending" || o.status === "picked" || o.status === "packed"
      );
      setOrders(filtered);
    } catch (err) {
      setError("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const createShipment = async () => {
    if (!selectedOrder) return;

    try {
      const res = await api.post("/shipments", {
        ...form,
        orderId: selectedOrder,
      });

      alert(`Shipment Created! Label: ${res.data.shipment.labelUrl}`);
      fetchOrders();
      setSelectedOrder("");
      setForm({ carrier: "TCS", serviceType: "standard", weight: 1 });
    } catch (err) {
      alert("Shipment Failed: " + (err.response?.data?.message || err.message));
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
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center gap-2">
        <AlertCircle className="h-5 w-5" />
        {error}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Truck className="h-8 w-8 text-[#0d6efd]" />
          <h2 className="text-3xl font-bold text-gray-900">Shipment Management</h2>
        </div>
        <div className="text-sm text-gray-500">
          Owner > Shipments
        </div>
      </div>

      {/* Create Shipment Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-5">
          <FileCheck className="h-5 w-5 text-[#0d6efd]" />
          <h3 className="text-lg font-semibold text-gray-800">Create New Shipment</h3>
        </div>

        {/* Form Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Order Select */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Select Order
            </label>
            <select
              value={selectedOrder}
              onChange={(e) => setSelectedOrder(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0d6efd] focus:border-transparent transition"
            >
              <option value="">-- Select an Order --</option>
              {orders.map((o) => (
                <option key={o._id} value={o._id}>
                  #{o.orderNumber} — {o.customerId?.firstName || "Customer"} {o.customerId?.lastName || ""}
                </option>
              ))}
            </select>
          </div>

          {/* Carrier */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Carrier
            </label>
            <select
              value={form.carrier}
              onChange={(e) => setForm({ ...form, carrier: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0d6efd] focus:border-transparent"
            >
              <option value="TCS">TCS</option>
              <option value="Leopards">Leopards</option>
              <option value="DHL">DHL</option>
            </select>
          </div>

          {/* Weight */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
              Weight (kg)
              <Weight className="h-4 w-4 text-gray-500" />
            </label>
            <input
              type="number"
              min="0.1"
              step="0.1"
              value={form.weight}
              onChange={(e) => setForm({ ...form, weight: parseFloat(e.target.value) || 0 })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0d6efd] focus:border-transparent"
            />
          </div>

          {/* Service Type */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Service Type
            </label>
            <select
              value={form.serviceType}
              onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0d6efd] focus:border-transparent"
            >
              <option value="standard">Standard</option>
              <option value="express">Express</option>
            </select>
          </div>
        </div>

        {/* Submit Button */}
        <button
          onClick={createShipment}
          disabled={!selectedOrder}
          className={`mt-6 w-full py-3 rounded-lg font-bold text-white transition flex items-center justify-center gap-2 shadow-md ${
            selectedOrder
              ? "bg-[#0d6efd] hover:bg-blue-700"
              : "bg-gray-400 cursor-not-allowed"
          }`}
        >
          <CheckCircle className="h-5 w-5" />
          Create Shipment & Generate Label
        </button>
      </div>

      {/* Orders to Ship (Optional Preview) */}
      {orders.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Package className="h-5 w-5 text-[#0d6efd]" />
            Orders Ready for Shipment ({orders.length})
          </h3>
          <div className="space-y-3">
            {orders.map((o) => (
              <div
                key={o._id}
                className={`p-3 rounded-lg border ${
                  selectedOrder === o._id
                    ? "border-[#0d6efd] bg-[#0d6efd]/5"
                    : "border-gray-200"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Hash className="h-4 w-4 text-gray-400" />
                    <span className="font-medium text-gray-900">#{o.orderNumber}</span>
                    <User className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-600">
                      {o.customerId?.firstName} {o.customerId?.lastName}
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      o.status === "pending"
                        ? "bg-yellow-100 text-yellow-800"
                        : o.status === "picked"
                        ? "bg-indigo-100 text-indigo-800"
                        : "bg-purple-100 text-purple-800"
                    }`}
                  >
                    {o.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ShipmentManager;