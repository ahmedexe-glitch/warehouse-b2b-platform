// src/pages/admin/WarehouseDetails.jsx
import React, { useEffect, useState, memo } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import {
  FileCheck2,
  Warehouse as WarehouseIcon,
  Mail,
  Phone,
  MapPin,
  Building,
  FileText,
  User,
  ArrowLeft,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

const API = "http://localhost:5001/b2bWharehouse";

const LoadingSpinner = memo(() => (
  <div className="p-6 flex items-center justify-center min-h-screen">
    <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#0d6efd] border-t-transparent"></div>
  </div>
));

const ErrorMessage = memo(({ message }) => (
  <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center gap-2 max-w-4xl mx-auto">
    <AlertCircle className="h-5 w-5" />
    {message}
  </div>
));

const DocumentLink = memo(({ icon: Icon, href, text }) => (
  <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-all">
    <Icon className="w-5 h-5 text-[#0d6efd]" />
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-[#0d6efd] hover:underline font-medium"
    >
      {text}
    </a>
  </div>
));

const InfoItem = memo(({ icon: Icon, label, value, className = "" }) => (
  <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200">
    <Icon className="w-5 h-5 text-[#0d6efd]" />
    <span className="font-medium text-gray-700">{label}:</span>
    <span className={`text-gray-900 font-medium ${className}`}>{value}</span>
  </div>
));

export default function WarehouseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [warehouse, setWarehouse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchWarehouse = async () => {
      try {
        setError("");
        const stored = localStorage.getItem("userData");
        if (!stored) throw new Error("No user data found.");

        const { email } = JSON.parse(stored);
        const tokenResponse = await axios.post(`${API}/auth/jwt_token`, { email });
        const serviceToken = tokenResponse.data.token;

        const response = await axios.get(`${API}/warehouses/getwarehousebyid/${id}`, {
          headers: { Authorization: `Bearer ${serviceToken}` },
        });
        setWarehouse(response.data.warehouse);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load warehouse");
      } finally {
        setLoading(false);
      }
    };
    fetchWarehouse();
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!warehouse) return null;

  const statusConfig = {
    Approved: { bg: "bg-green-100", text: "text-green-800", icon: CheckCircle },
    Rejected: { bg: "bg-red-100", text: "text-red-800", icon: AlertCircle },
    Pending: { bg: "bg-yellow-100", text: "text-yellow-800", icon: AlertCircle },
  };
  const config = statusConfig[warehouse.regStatus] || statusConfig.Pending;
  const StatusIcon = config.icon;

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-[#0d6efd] hover:text-blue-700 font-medium transition"
        >
          <ArrowLeft className="h-5 w-5" />
          Back to List
        </button>
        <div className="text-sm text-gray-500">
          Admin > Warehouses > Details
        </div>
      </div>

      {/* Warehouse Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <WarehouseIcon className="h-8 w-8 text-[#0d6efd]" />
              {warehouse.warehouseName}
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold ${config.bg} ${config.text}`}
            >
              <StatusIcon className="h-4 w-4" />
              {warehouse.regStatus}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column */}
            <div className="space-y-5">
              <div className="bg-gray-50 rounded-xl p-5 space-y-4">
                <h2 className="text-lg font-semibold text-gray-800">Basic Information</h2>
                <div className="space-y-3">
                  <InfoItem icon={User} label="Owner" value={warehouse.ownerName} />
                  <InfoItem icon={Phone} label="Contact" value={warehouse.ownerContact} />
                  <InfoItem icon={Building} label="Type" value={warehouse.warehouseType} />
                  <InfoItem icon={Building} label="Capacity" value={warehouse.capacity} />
                  <InfoItem icon={FileText} label="Reg No" value={warehouse.businessRegNo} />
                  <InfoItem
                    icon={Mail}
                    label="Email"
                    value={
                      <a href={`mailto:${warehouse.contactEmail}`} className="text-[#0d6efd] hover:underline">
                        {warehouse.contactEmail}
                      </a>
                    }
                  />
                  <div className="flex items-start gap-3 p-3 bg-white rounded-lg border border-gray-200">
                    <MapPin className="h-5 w-5 text-[#0d6efd] mt-0.5" />
                    <div>
                      <span className="font-medium text-gray-700">Address:</span>
                      <p className="text-gray-900 mt-1">
                        {`${warehouse.streetAddress}, ${warehouse.city}, ${warehouse.state} ${warehouse.zipCode}, ${warehouse.country}`}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-5">
              <div className="bg-gray-50 rounded-xl p-5 space-y-4">
                <h2 className="text-lg font-semibold text-gray-800">Additional Details</h2>
                <div className="space-y-3">
                  <div className="bg-white p-4 rounded-lg border border-gray-200">
                    <h3 className="font-medium text-gray-700 mb-1">Operating Hours</h3>
                    <p className="text-gray-900">{warehouse.operatingHours}</p>
                  </div>
                  {warehouse.amenities && (
                    <div className="bg-white p-4 rounded-lg border border-gray-200">
                      <h3 className="font-medium text-gray-700 mb-1">Amenities</h3>
                      <p className="text-gray-900">{warehouse.amenities}</p>
                    </div>
                  )}
                  {warehouse.safetyCertifications && (
                    <div className="bg-white p-4 rounded-lg border border-gray-200">
                      <h3 className="font-medium text-gray-700 mb-1">Safety Certifications</h3>
                      <p className="text-gray-900">{warehouse.safetyCertifications}</p>
                    </div>
                  )}
                </div>
              </div>

              {warehouse.image && (
                <div className="bg-gray-50 rounded-xl p-5">
                  <h2 className="text-lg font-semibold text-gray-800 mb-3">Warehouse Image</h2>
                  <div className="rounded-lg overflow-hidden border border-gray-200">
                    <img
                      src={`http://localhost:5001/${warehouse.image}`}
                      alt="Warehouse"
                      className="w-full h-64 object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                </div>
              )}

              <div className="bg-gray-50 rounded-xl p-5">
                <h2 className="text-lg font-semibold text-gray-800 mb-3">Documents</h2>
                <div className="space-y-2">
                  {warehouse.businessDoc && (
                    <DocumentLink
                      icon={FileText}
                      href={`http://localhost:5001/${warehouse.businessDoc}`}
                      text="Business Registration"
                    />
                  )}
                  {warehouse.insuranceDoc && (
                    <DocumentLink
                      icon={FileCheck2}
                      href={`http://localhost:5001/${warehouse.insuranceDoc}`}
                      text="Insurance Certificate"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}