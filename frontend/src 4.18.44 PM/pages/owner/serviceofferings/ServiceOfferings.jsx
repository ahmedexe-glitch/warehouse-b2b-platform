// frontend/src/pages/owner/ServiceOfferings.jsx
import React, { useState, useEffect } from "react";
import {
  Plus,
  Package,
  DollarSign,
  Tag,
  Settings,
  Trash2,
  Pencil,
  X,
  AlertCircle,
  CheckCircle,
  Warehouse,
} from "lucide-react";
import axios from "axios";

const API = "http://localhost:5001/b2bWharehouse";

const getToken = async () => {
  const { email } = JSON.parse(localStorage.getItem("userData") || "{}");
  const res = await axios.post(`${API}/auth/jwt_token`, { email });
  return res.data.token;
};

export default function ServiceOfferings() {
  const [warehouses, setWarehouses] = useState([]);
  const [selectedW, setSelectedW] = useState("");
  const [services, setServices] = useState([]);
  const [form, setForm] = useState({ name: "", type: "", price: "" });
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch warehouses
  useEffect(() => {
    (async () => {
      try {
        setError("");
        const { id } = JSON.parse(localStorage.getItem("userData") || "{}");
        const token = await getToken();
        const res = await axios.get(`${API}/warehouses/getwarehousesbyowner/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const approved = (res.data.warehouses || []).filter(w => w.regStatus === "Approved");
        setWarehouses(approved);
        if (approved.length > 0) setSelectedW(approved[0]._id);
      } catch (e) {
        setError("Failed to load warehouses.");
      }
    })();
  }, []);

  // Fetch services
  useEffect(() => {
    if (!selectedW) return;
    (async () => {
      try {
        setError("");
        const token = await getToken();
        const res = await axios.get(`${API}/service/warehouse/${selectedW}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setServices(res.data.services || []);
      } catch (err) {
        setError("Failed to load services.");
        setServices([]);
      }
    })();
  }, [selectedW]);

  // Add service
  const addService = async () => {
    if (!form.name || !form.type || !form.price || !selectedW) return;
    try {
      setBusy(true);
      setError("");
      const token = await getToken();
      const serviceRes = await axios.post(
        `${API}/service/create`,
        {
          serviceName: form.name,
          serviceType: form.type,
          price: Number(form.price),
          warehouseId: selectedW,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setServices((s) => [...s, serviceRes.data.service]);
      setForm({ name: "", type: "", price: "" });
    } catch (e) {
      setError(e.response?.data?.message || "Failed to add service");
    } finally {
      setBusy(false);
    }
  };

  // Remove service
  const removeService = async (id) => {
    if (!window.confirm("Delete this service?")) return;
    try {
      const token = await getToken();
      await axios.delete(`${API}/service/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setServices((s) => s.filter((srv) => srv._id !== id));
    } catch (e) {
      setError(e.response?.data?.message || "Failed to delete");
    }
  };

  // Save edits
  const saveEdit = async () => {
    try {
      setSaving(true);
      setError("");
      const token = await getToken();
      const { _id, serviceName, serviceType, price } = edit;
      const res = await axios.put(
        `${API}/service/${_id}`,
        { serviceName, serviceType, price: Number(price) },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setServices((s) => s.map((srv) => (srv._id === _id ? res.data.service : srv)));
      setEdit(null);
    } catch (e) {
      setError(e.response?.data?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Settings className="h-8 w-8 text-[#0d6efd]" />
          <h1 className="text-3xl font-bold text-gray-900">Service Offerings</h1>
        </div>
        <div className="text-sm text-gray-500">
          Owner > Services
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-5 py-3 rounded-xl flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          {error}
        </div>
      )}

      {/* Warehouse Selector */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <label className="text-sm font-semibold text-gray-700">Select Warehouse:</label>
          <select
            value={selectedW}
            onChange={(e) => setSelectedW(e.target.value)}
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
        {!warehouses.length && !error && (
          <p className="mt-3 text-sm text-orange-700">
            No approved warehouses. Register one first.
          </p>
        )}
      </div>

      {/* Services Grid */}
      {services.length === 0 ? (
        selectedW ? (
          <div className="bg-white p-12 rounded-xl shadow-sm text-center border border-gray-200">
            <Tag className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <p className="text-lg text-gray-600">No services added yet.</p>
          </div>
        ) : null
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((srv) => (
            <div
              key={srv._id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-lg transition-all duration-200"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <Tag className="h-4 w-4 text-[#0d6efd]" />
                    {srv.serviceName}
                  </h3>
                  <p className="text-sm text-gray-500">{srv.serviceType}</p>
                </div>
                <button
                  onClick={() => removeService(srv._id)}
                  className="text-red-600 hover:text-red-700 transition"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>

              <div className="flex items-center justify-between mt-4">
                <span className="text-xl font-bold text-green-600 flex items-center">
                  <DollarSign className="h-5 w-5" />
                  {srv.price}
                </span>
                <button
                  onClick={() => setEdit(srv)}
                  className="text-[#0d6efd] hover:text-blue-700 font-medium flex items-center gap-1 text-sm"
                >
                  <Pencil className="h-4 w-4" />
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Service Form */}
      {selectedW && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-2xl mx-auto">
          <h2 className="text-xl font-semibold text-gray-800 mb-5 flex items-center gap-2">
            <Plus className="h-5 w-5 text-[#0d6efd]" />
            Add New Service
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              placeholder="Service Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
            />
            <input
              placeholder="Service Type"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
            />
            <input
              type="number"
              placeholder="Price"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
            />
          </div>

          <button
            onClick={addService}
            disabled={busy || !form.name || !form.type || !form.price}
            className="mt-4 w-full bg-[#0d6efd] hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-2.5 rounded-lg transition flex items-center justify-center gap-2"
          >
            {busy ? (
              <>
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                Adding...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Add Service
              </>
            )}
          </button>
        </div>
      )}

      {/* Edit Modal */}
      {edit && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xl font-bold text-gray-900">Edit Service</h3>
              <button
                onClick={() => setEdit(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <input
                value={edit.serviceName}
                onChange={(e) => setEdit({ ...edit, serviceName: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
              />
              <input
                value={edit.serviceType}
                onChange={(e) => setEdit({ ...edit, serviceType: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
              />
              <input
                type="number"
                value={edit.price}
                onChange={(e) => setEdit({ ...edit, price: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
              />
            </div>

            <button
              onClick={saveEdit}
              disabled={saving}
              className="mt-5 w-full bg-[#0d6efd] hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-2.5 rounded-lg transition flex items-center justify-center gap-2"
            >
              {saving ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}