// src/pages/Owner/DocumentVerification.jsx
import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import {
  FileText,
  FileCheck,
  FileX,
  FileQuestion,
  RefreshCw,
  Search,
  MapPin,
  Building,
  Mail,
  Phone,
  X as Close,
} from "lucide-react";

// ✅ Correct backend API route
const API = "http://localhost:5001/b2bWharehouse/warehouses";  // ← fixed
const PAGE_SIZE = 10;

const DocumentVerification = () => {
  /* ───────────────────────────── state ───────────────────────────── */
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* ui controls */
  const [search, setSearch] = useState("");
  const [statusFilter, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  /* modal */
  const [selected, setSelected] = useState(null);

  /* ───────────────────────── fetch warehouses ───────────────────────── */
  const fetchData = async () => {
    try {
      setLoading(true);
      const stored = localStorage.getItem("userData");
      if (!stored) throw new Error("No user data in localStorage");

      const { id, email } = JSON.parse(stored);

      // 🔹 Get JWT token
      const tokenRes = await axios.post(
        `http://localhost:5001/b2bWharehouse/auth/jwt_token`,  // ← fixed
        { email }
      );
      const token = tokenRes.data.token;

      const res = await axios.get(`${API}/getwarehousesbyowner/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data && Array.isArray(res.data.warehouses)) {
        setWarehouses(res.data.warehouses);
      } else {
        setWarehouses([]);
      }
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  /* ───────────────────────── filtering & pagination ───────────────────────── */
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return warehouses
      .filter((w) =>
        term
          ? w.warehouseName?.toLowerCase().includes(term) ||
          w.city?.toLowerCase().includes(term) ||
          w.state?.toLowerCase().includes(term)
          : true
      )
      .filter((w) =>
        statusFilter === "all" ? true : w.regStatus === statusFilter
      );
  }, [warehouses, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  /* ───────────────────────── badge ───────────────────────── */
  const badge = (s) => {
    const base =
      "inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium";
    if (s === "Approved")
      return (
        <span className={`${base} bg-emerald-50 text-emerald-700`}>
          <FileCheck className="w-4 h-4" />
          Approved
        </span>
      );
    if (s === "Rejected")
      return (
        <span className={`${base} bg-rose-50 text-rose-700`}>
          <FileX className="w-4 h-4" />
          Rejected
        </span>
      );
    return (
      <span className={`${base} bg-amber-50 text-amber-700`}>
        <FileQuestion className="w-4 h-4" />
        Pending
      </span>
    );
  };

  /* ───────────────────────── UI ───────────────────────── */
  if (loading)
    return (
      <div className="flex flex-col justify-center items-center min-h-screen gap-3 bg-slate-50">
        <RefreshCw className="h-8 w-8 animate-spin text-indigo-600" />
        <p className="font-medium">Loading warehouses…</p>
      </div>
    );

  if (error)
    return (
      <div className="flex flex-col justify-center items-center min-h-screen gap-3 bg-slate-50">
        <p className="text-red-600 font-semibold">{error}</p>
        <button
          onClick={fetchData}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );

  return (
    <div className="container mx-auto px-4 py-6 md:px-6 lg:px-8">
      <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-4 sm:p-6 md:p-8 rounded-2xl shadow-xl space-y-6">
        {/* header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-2 mb-4 lg:mb-0">
            <FileText className="w-7 h-7 text-indigo-600" />
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-800">
              Document Verification & Approval
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-3 items-center">
            {/* search */}
            <div className="relative w-full sm:w-72 mb-2 sm:mb-0">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search name / location…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-3 py-2 rounded-md border text-sm focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            {/* filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full sm:w-auto border rounded-md px-3 py-2 text-sm bg-white mb-2 sm:mb-0"
            >
              <option value="all">All statuses</option>
              <option value="Approved">Approved</option>
              <option value="Pending">Pending</option>
              <option value="Rejected">Rejected</option>
            </select>

            {/* refresh */}
            <button
              onClick={fetchData}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
            >
              <RefreshCw className="w-4 h-4 animate-spin-slow" /> Refresh
            </button>
          </div>
        </div>

        {/* list */}
        <div className="grid gap-4">
          {paginated.map((w) => (
            <div
              key={w._id}
              onClick={() => setSelected(w)}
              className="cursor-pointer grid grid-cols-2 md:grid-cols-3 items-center bg-white border-2 border-slate-200 p-4 sm:p-5 rounded-xl hover:border-indigo-200 hover:shadow-md transition-all"
            >
              <span className="col-span-1 font-semibold text-slate-700 truncate">
                {w.warehouseName}
              </span>
              <div className="col-span-1 md:col-span-2 flex justify-end">
                {badge(w.regStatus)}
              </div>
            </div>
          ))}

          {paginated.length === 0 && (
            <div className="text-center text-gray-500 py-8">
              No warehouses match your filters.
            </div>
          )}
        </div>

        {/* pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-4">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1 border rounded-md text-sm disabled:opacity-40 hover:bg-gray-100 transition-colors"
            >
              Prev
            </button>
            <span className="text-sm font-medium">
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 border rounded-md text-sm disabled:opacity-40 hover:bg-gray-100 transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 space-y-4 relative overflow-y-auto max-h-[90vh]">
            <button
              onClick={() => setSelected(null)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
            >
              <Close className="w-5 h-5" />
            </button>

            <h2 className="text-xl md:text-2xl font-bold text-slate-800 break-words">
              {selected.warehouseName}
            </h2>

            <div className="space-y-2 text-xs sm:text-sm text-gray-700">
              <p className="flex items-center gap-2">
                <Building className="w-4 h-4 flex-shrink-0" />{" "}
                {selected.warehouseType}
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 flex-shrink-0" />
                {selected.streetAddress}, {selected.city}, {selected.state}{" "}
                {selected.zipCode}
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 flex-shrink-0" />{" "}
                {selected.ownerContact}
              </p>
              <a
                href={`mailto:${selected.contactEmail}`}
                className="flex items-center gap-2 text-blue-600 hover:underline"
              >
                <Mail className="w-4 h-4 flex-shrink-0" />{" "}
                {selected.contactEmail}
              </a>
              <p className="flex items-center gap-2">
                <FileText className="w-4 h-4 flex-shrink-0" /> Reg No:
                {selected.businessRegNo}
              </p>
              {badge(selected.regStatus)}
            </div>

            {selected.image && (
              <img
                src={`http://localhost:5001/${selected.image}`}
                alt="Warehouse"
                className="w-full max-h-56 object-cover rounded-lg"
              />
            )}

            <div className="space-y-2">
              {selected.businessDoc && (
                <a
                  href={`http://localhost:5001/${selected.businessDoc}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-blue-600 hover:underline text-xs sm:text-sm"
                >
                  <FileText className="w-4 h-4 flex-shrink-0" /> Business Document
                </a>
              )}
              {selected.insuranceDoc && (
                <a
                  href={`http://localhost:5001/${selected.insuranceDoc}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-blue-600 hover:underline text-xs sm:text-sm"
                >
                  <FileText className="w-4 h-4 flex-shrink-0" /> Insurance Document
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentVerification;
