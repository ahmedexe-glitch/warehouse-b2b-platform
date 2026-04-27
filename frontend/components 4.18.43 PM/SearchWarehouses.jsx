// src/components/SearchWarehouses.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Search,
  MapPin,
  Package,
  DollarSign,
  AlertCircle,
  Filter,
  ChevronUp,
  ChevronDown,
  ArrowUpDown,
} from "lucide-react";

const API_BASE_URL = "http://localhost:5001/b2bWharehouse/warehouses";

const SearchWarehouses = () => {
  const [filters, setFilters] = useState({
    term: "",
    lat: "",
    lon: "",
    minCapacity: "",
    maxPrice: "",
    serviceType: "",
    sortBy: "pricePerMonth",
  });

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isFilterExpanded, setIsFilterExpanded] = useState(true);

  // Auto-search when sort changes
  useEffect(() => {
    if (results.length > 0) {
      handleSearch();
    }
  }, [filters.sortBy]);

  const handleChange = (e) => {
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSearch = async () => {
    setLoading(true);
    setError("");
    setResults([]);

    try {
      const validFilters = Object.fromEntries(
        Object.entries(filters).filter(([_, v]) => v !== "")
      );

      const token = localStorage.getItem("authToken");
      if (!token) {
        setError("Unauthorized. Please log in first.");
        setLoading(false);
        return;
      }

      const response = await axios.get(`${API_BASE_URL}/match`, {
        params: validFilters,
        headers: { Authorization: `Bearer ${token}` },
      });

      setResults(response.data?.warehouses || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to search warehouses.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-8 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Search className="h-8 w-8 text-[#0d6efd]" />
            <h2 className="text-3xl font-bold text-gray-900">Find the Perfect Warehouse</h2>
          </div>
          <div className="text-sm text-gray-500">
            Customer > Search
          </div>
        </div>

        {/* Filters - Collapsible */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div
            className="flex items-center justify-between p-5 cursor-pointer hover:bg-gray-50 transition"
            onClick={() => setIsFilterExpanded(!isFilterExpanded)}
          >
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-[#0d6efd]" />
              <h3 className="text-lg font-semibold text-gray-800">Filters & Sorting</h3>
            </div>
            {isFilterExpanded ? (
              <ChevronUp className="h-5 w-5 text-gray-500" />
            ) : (
              <ChevronDown className="h-5 w-5 text-gray-500" />
            )}
          </div>

          {isFilterExpanded && (
            <div className="p-5 pt-0 space-y-5 border-t border-gray-100">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <input
                  name="term"
                  value={filters.term}
                  onChange={handleChange}
                  placeholder="Warehouse name or keyword"
                  className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                />
                <input
                  name="lat"
                  value={filters.lat}
                  onChange={handleChange}
                  placeholder="Latitude"
                  type="number"
                  step="any"
                  className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                />
                <input
                  name="lon"
                  value={filters.lon}
                  onChange={handleChange}
                  placeholder="Longitude"
                  type="number"
                  step="any"
                  className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                />
                <input
                  name="minCapacity"
                  value={filters.minCapacity}
                  onChange={handleChange}
                  placeholder="Min Capacity (sq ft)"
                  type="number"
                  className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                />
                <input
                  name="maxPrice"
                  value={filters.maxPrice}
                  onChange={handleChange}
                  placeholder="Max Price ($/month)"
                  type="number"
                  className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                />
                <input
                  name="serviceType"
                  value={filters.serviceType}
                  onChange={handleChange}
                  placeholder="Service (e.g., Cold Storage)"
                  className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-4 items-end">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <ArrowUpDown className="inline h-4 w-4 mr-1" />
                    Sort By
                  </label>
                  <select
                    name="sortBy"
                    value={filters.sortBy}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                  >
                    <option value="pricePerMonth">Price: Low to High</option>
                    <option value="pricePerMonthDesc">Price: High to Low</option>
                    <option value="capacity">Capacity: Low to High</option>
                    <option value="capacityDesc">Capacity: High to Low</option>
                  </select>
                </div>

                <button
                  onClick={handleSearch}
                  disabled={loading}
                  className="w-full sm:w-auto bg-[#0d6efd] hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold px-6 py-2.5 rounded-lg shadow-md transition flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4" />
                      Search Warehouses
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-5 py-3 rounded-xl flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            {error}
          </div>
        )}

        {/* Results */}
        <div className="space-y-6">
          <h3 className="text-xl font-semibold text-gray-800">
            Search Results ({results.length})
          </h3>

          {!loading && results.length === 0 && !error && (
            <div className="bg-orange-50 border border-orange-200 text-orange-700 px-5 py-3 rounded-xl flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              No warehouses match your criteria. Try adjusting your filters.
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((w) => (
              <div
                key={w._id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-200"
              >
                <div className="p-5 space-y-3">
                  <h4 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#0d6efd]" />
                    {w.warehouseName}
                  </h4>

                  <div className="space-y-2 text-sm text-gray-600">
                    <p className="flex items-center gap-2">
                      <Package className="h-3.5 w-3.5 text-gray-400" />
                      Capacity: <span className="font-medium text-gray-800">{w.capacity} sq ft</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-gray-400" />
                      {w.city}, {w.country}
                    </p>
                    {w.services && w.services.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {w.services.map((s) => (
                          <span
                            key={s}
                            className="inline-block bg-[#0d6efd]/10 text-[#0d6efd] text-xs font-medium px-2.5 py-1 rounded-full"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-gray-50 px-5 py-4 border-t border-gray-200 flex items-center justify-between">
                  <div className="text-xl font-bold text-green-600">
                    ${w.pricePerMonth}
                    <span className="text-xs font-normal text-gray-500"> /month</span>
                  </div>
                  <button
                    onClick={() => alert(`Booking warehouse: ${w.warehouseName}`)}
                    className="bg-green-600 hover:bg-green-700 text-white font-bold px-5 py-2 rounded-lg transition shadow-sm"
                  >
                    View & Book
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchWarehouses;