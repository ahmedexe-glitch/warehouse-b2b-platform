// src/pages/customer/ShipmentTracking.jsx
import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { useParams } from "react-router-dom";
import {
  Truck,
  MapPin,
  Clock,
  PackageSearch,
  CheckCircle,
  AlertCircle,
  Calendar,
  Package,
} from "lucide-react";

const ShipmentTracking = () => {
  const { orderId } = useParams();
  const [shipment, setShipment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTracking();
  }, [orderId]);

  const loadTracking = async () => {
    try {
      const { data } = await api.get(`/shipments/customer?orderId=${orderId}`);
      setShipment(data[0] || null);
    } catch (err) {
      console.error("Tracking error", err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "delivered": return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "in_transit": return <Truck className="h-5 w-5 text-blue-600" />;
      case "out_for_delivery": return <Package className="h-5 w-5 text-indigo-600" />;
      default: return <Clock className="h-5 w-5 text-yellow-600" />;
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#0d6efd] border-t-transparent"></div>
      </div>
    );
  }

  if (!shipment) {
    return (
      <div className="p-6 bg-gray-50 border border-gray-200 rounded-xl text-center">
        <PackageSearch className="h-12 w-12 text-gray-400 mx-auto mb-3" />
        <p className="text-gray-600 font-medium">No tracking information available.</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Truck className="h-8 w-8 text-[#0d6efd]" />
          <h2 className="text-3xl font-bold text-gray-900">Shipment Tracking</h2>
        </div>
        <div className="text-sm text-gray-500">
          Customer > Track
        </div>
      </div>

      {/* Summary Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Shipment Details</h3>
            <div className="space-y-2 text-sm">
              <p className="flex items-center gap-2">
                <Package className="h-4 w-4 text-[#0d6efd]" />
                <strong>Tracking #:</strong> {shipment.trackingNumber}
              </p>
              <p className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-gray-500" />
                <strong>Carrier:</strong> {shipment.carrier}
              </p>
              <p className="flex items-center gap-2">
                {getStatusIcon(shipment.status)}
                <strong>Status:</strong> 
                <span className="ml-1 font-medium capitalize">{shipment.status.replace(/_/g, ' ')}</span>
              </p>
              {shipment.estimatedDelivery && (
                <p className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-green-600" />
                  <strong>Est. Delivery:</strong> 
                  {new Date(shipment.estimatedDelivery).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Order Info</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Order:</strong> {shipment.orderId?.orderNumber}</p>
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#0d6efd]" />
                {shipment.orderId?.warehouseId?.warehouseName || 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tracking Timeline */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-5">Tracking History</h3>
        
        {shipment.trackingHistory?.length > 0 ? (
          <div className="relative">
            {shipment.trackingHistory.map((t, i) => (
              <div key={i} className="flex gap-4 pb-6 last:pb-0">
                <div className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    i === 0 ? 'bg-[#0d6efd] text-white' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {getStatusIcon(t.status)}
                  </div>
                  {i < shipment.trackingHistory.length - 1 && (
                    <div className="w-0.5 h-full bg-gray-300 mt-2"></div>
                  )}
                </div>

                <div className="flex-1 bg-gray-50 rounded-lg p-4">
                  <p className="font-medium text-gray-900 capitalize">
                    {t.status.replace(/_/g, ' ')}
                  </p>
                  {t.note && <p className="text-sm text-gray-600 mt-1">{t.note}</p>}
                  <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {t.timestamp ? new Date(t.timestamp).toLocaleString() : 'N/A'}
                  </p>
                  {t.location && (
                    <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {t.location}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">No tracking updates yet.</p>
        )}
      </div>
    </div>
  );
};

export default ShipmentTracking;