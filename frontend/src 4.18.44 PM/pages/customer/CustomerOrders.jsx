// src/pages/customer/CustomerOrders.jsx
import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';
import {
  Package,
  Truck,
  CheckCircle,
  Clock,
  AlertCircle,
  MapPin,
  DollarSign,
} from "lucide-react";

const CustomerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const { data } = await api.get('/orders/customer');
      setOrders(data);
    } catch (err) {
      alert('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case 'delivered':
        return { icon: CheckCircle, color: 'text-green-700', bg: 'bg-green-100' };
      case 'shipped':
        return { icon: Truck, color: 'text-blue-700', bg: 'bg-blue-100' };
      case 'processing':
        return { icon: Clock, color: 'text-yellow-700', bg: 'bg-yellow-100' };
      default:
        return { icon: AlertCircle, color: 'text-gray-700', bg: 'bg-gray-100' };
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#0d6efd] border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Package className="h-8 w-8 text-[#0d6efd]" />
          <h2 className="text-3xl font-bold text-gray-900">My Orders</h2>
        </div>
        <div className="text-sm text-gray-500">
          Customer > Orders
        </div>
      </div>

      {/* Orders List */}
      {orders.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 text-center">
          <Package className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 font-medium">No orders yet.</p>
          <p className="text-sm text-gray-500 mt-1">Your booked warehouses will appear here.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {orders.map((o) => {
            const status = getStatusConfig(o.status);
            const StatusIcon = status.icon;

            return (
              <div
                key={o._id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-lg transition-all duration-200"
              >
                {/* Order Header */}
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Order #{o.orderNumber}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {new Date(o.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${status.bg} ${status.color}`}>
                    <StatusIcon className="h-3.5 w-3.5" />
                    {o.status.charAt(0).toUpperCase() + o.status.slice(1)}
                  </div>
                </div>

                {/* Warehouse Info */}
                <div className="space-y-2 text-sm">
                  <p className="flex items-center gap-2 text-gray-700">
                    <MapPin className="h-4 w-4 text-[#0d6efd]" />
                    <span className="font-medium">{o.warehouseId?.warehouseName || 'N/A'}</span>
                  </p>
                  <p className="flex items-center gap-2 text-gray-600">
                    <Package className="h-4 w-4 text-gray-400" />
                    Capacity: <span className="font-medium">{o.capacity} sq ft</span>
                  </p>
                  {o.price && (
                    <p className="flex items-center gap-2 text-gray-700">
                      <DollarSign className="h-4 w-4 text-green-600" />
                      <span className="font-medium">${o.price}</span>
                    </p>
                  )}
                </div>

                {/* Tracking Info */}
                {o.trackingNumber && (
                  <div className="mt-3 p-2 bg-gray-50 rounded-lg text-xs">
                    <p className="text-gray-600">
                      <strong>Tracking:</strong> {o.trackingNumber}
                    </p>
                    <p className="text-gray-500">via {o.carrier}</p>
                  </div>
                )}

                {/* Action Button */}
                {(o.status === 'shipped' || o.status === 'delivered') && (
                  <button
                    onClick={() => navigate(`/customer/shipments/${o._id}`)}
                    className="mt-4 w-full bg-[#0d6efd] hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg transition flex items-center justify-center gap-2"
                  >
                    <Truck className="h-4 w-4" />
                    Track Shipment
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CustomerOrders;