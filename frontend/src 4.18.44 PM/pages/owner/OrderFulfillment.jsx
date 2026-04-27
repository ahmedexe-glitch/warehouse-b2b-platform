// frontend/src/pages/owner/OrderFulfillment.jsx
import React, { useEffect, useState } from "react";
import api from "../../services/api";
import {
  Package,
  Truck,
  CheckCircle,
  Clock,
  AlertCircle,
  User,
  Hash,
} from "lucide-react";

const OrderFulfillment = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setError("");
      const { data } = await api.get("/orders/owner");
      setOrders(data || []);
    } catch (err) {
      setError("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId, status) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      fetchOrders();
    } catch (err) {
      alert("Update failed: " + (err.response?.data?.message || err.message));
    }
  };

  const getStatusConfig = (status) => {
    const config = {
      pending: { label: "Pending", color: "bg-yellow-100 text-yellow-800", icon: Clock },
      picked: { label: "Picked", color: "bg-indigo-100 text-indigo-800", icon: Package },
      packed: { label: "Packed", color: "bg-purple-100 text-purple-800", icon: Package },
      shipped: { label: "Shipped", color: "bg-blue-100 text-blue-800", icon: Truck },
      delivered: { label: "Delivered", color: "bg-green-100 text-green-800", icon: CheckCircle },
    };
    return config[status] || { label: status, color: "bg-gray-100 text-gray-800", icon: AlertCircle };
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
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Truck className="h-8 w-8 text-[#0d6efd]" />
          <h2 className="text-3xl font-bold text-gray-900">Order Fulfillment</h2>
        </div>
        <div className="text-sm text-gray-500">
          Owner > Orders
        </div>
      </div>

      {/* Orders List */}
      {orders.length === 0 ? (
        <div className="bg-white p-12 rounded-xl shadow-sm text-center border border-gray-200">
          <Package className="h-16 w-16 mx-auto mb-4 text-gray-300" />
          <p className="text-lg text-gray-600">No orders to fulfill at the moment.</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {orders.map((order) => {
            const statusConfig = getStatusConfig(order.status);
            const StatusIcon = statusConfig.icon;

            return (
              <div
                key={order._id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-all duration-200"
              >
                <div className="grid md:grid-cols-3 gap-4">
                  {/* Order Info */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Hash className="h-4 w-4 text-gray-400" />
                      <p className="font-medium text-gray-900">
                        Order: <span className="font-mono">{order.orderNumber}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-gray-400" />
                      <p className="text-sm text-gray-700">
                        {order.customerId?.firstName} {order.customerId?.lastName}
                      </p>
                    </div>
                  </div>

                  {/* Status */}
                  <div className="flex items-center justify-center md:justify-start">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${statusConfig.color}`}
                    >
                      <StatusIcon className="h-3.5 w-3.5" />
                      {statusConfig.label}
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-end items-center gap-2">
                    {order.status === "pending" && (
                      <button
                        onClick={() => updateStatus(order._id, "picked")}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-semibold text-sm transition shadow-sm"
                      >
                        Mark as Picked
                      </button>
                    )}
                    {order.status === "picked" && (
                      <button
                        onClick={() => updateStatus(order._id, "packed")}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-semibold text-sm transition shadow-sm"
                      >
                        Mark as Packed
                      </button>
                    )}
                    {order.status === "packed" && (
                      <button
                        onClick={() => updateStatus(order._id, "shipped")}
                        className="bg-[#0d6efd] hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold text-sm transition shadow-sm"
                      >
                        Mark as Shipped
                      </button>
                    )}
                    {order.status === "shipped" && (
                      <span className="text-sm text-gray-500 italic">
                        Awaiting delivery confirmation
                      </span>
                    )}
                    {order.status === "delivered" && (
                      <span className="text-sm font-medium text-green-700 flex items-center gap-1">
                        <CheckCircle className="h-4 w-4" />
                        Delivered
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrderFulfillment;