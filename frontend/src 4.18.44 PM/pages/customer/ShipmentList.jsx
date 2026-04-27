// src/pages/customer/ShipmentList.jsx
import React, { useEffect, useState } from "react";
import { PackageSearch, Truck, ArrowRight, CheckCircle, Clock } from "lucide-react";
import api from "../../services/api";
import { useNavigate } from "react-router-dom";

const ShipmentList = () => {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchShipments();
  }, []);

  const fetchShipments = async () => {
    try {
      const { data } = await api.get("/shipments/customer");
      setShipments(data);
    } catch (err) {
      console.error("Error loading shipments:", err);
      alert("Failed to load shipments");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      delivered: { icon: CheckCircle, color: 'text-green-700', bg: 'bg-green-100' },
      in_transit: { icon: Truck, color: 'text-blue-700', bg: 'bg-blue-100' },
      out_for_delivery: { icon: Truck, color: 'text-indigo-700', bg: 'bg-indigo-100' },
      default: { icon: Clock, color: 'text-yellow-700', bg: 'bg-yellow-100' },
    };
    const config = map[status] || map.default;
    const Icon = config.icon;
    return (
      <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${config.bg} ${config.color}`}>
        <Icon className="h-3 w-3" />
        {status.replace(/_/g, ' ')}
      </span>
    );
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
          <Truck className="h-8 w-8 text-[#0d6efd]" />
          <h2 className="text-3xl font-bold text-gray-900">My Shipments</h2>
        </div>
        <div className="text-sm text-gray-500">
          Customer > Shipments
        </div>
      </div>

      {/* Shipments Grid */}
      {shipments.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 text-center">
          <PackageSearch className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 font-medium">No shipments yet.</p>
          <p className="text-sm text-gray-500 mt-1">Track your booked warehouse shipments here.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {shipments.map((s) => (
            <div
              key={s._id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-lg transition-all duration-200"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="font-semibold text-gray-800">Order #{s.orderId?.orderNumber}</p>
                  <p className="text-xs text-gray-500">
                    {s.createdAt ? new Date(s.createdAt).toLocaleDateString() : ''}
                  </p>
                </div>
                {getStatusBadge(s.status || 'label_created')}
              </div>

              <div className="space-y-2 text-sm text-gray-600">
                <p><strong>Tracking:</strong> {s.trackingNumber}</p>
                <p><strong>Carrier:</strong> {s.carrier}</p>
              </div>

              <button
                onClick={() => navigate(`/customer/shipments/${s.orderId?._id}`)}
                className="mt-4 w-full bg-[#0d6efd] hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg transition flex items-center justify-center gap-2"
              >
                Track Shipment
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ShipmentList;