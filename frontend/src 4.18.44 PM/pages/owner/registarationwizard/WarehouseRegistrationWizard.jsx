// src/pages/owner/WarehouseRegistrationWizard.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import {
  Warehouse,
  User,
  Phone,
  Building2,
  Mail,
  Clock,
  Shield,
  Award,
  Image as ImageIcon,
  FileText,
  FileCheck2,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Send,
  DollarSign,
  AlertCircle,
  CheckCircle,
  Upload,
} from "lucide-react";

const API = "http://localhost:5001/b2bWharehouse";

const WarehouseRegistrationWizard = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [userData, setUserData] = useState({ id: "", email: "" });

  useEffect(() => {
    const stored = localStorage.getItem("userData");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setUserData({ id: parsed.id, email: parsed.email });
        setForm((prev) => ({
          ...prev,
          contactEmail: parsed.email || "",
          userId: parsed.id || "",
        }));
      } catch (e) {
        console.warn("Invalid userData in localStorage");
      }
    }
  }, []);

  const [form, setForm] = useState({
    warehouseName: "",
    warehouseType: "",
    ownerName: "",
    ownerContact: "",
    capacity: "",
    businessRegNo: "",
    streetAddress: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
    contactEmail: "",
    operatingHours: "",
    amenities: "",
    safetyCertifications: "",
    services: "",
    pricePerMonth: "",
    latitude: "",
    longitude: "",
    image: null,
    businessDoc: null,
    insuranceDoc: null,
    userId: "",
    regStatus: "Pending",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    if (files && files[0]) {
      setForm((prev) => ({ ...prev, [name]: files[0] }));
    }
  };

  const nextStep = () => {
    if (validateStep(step)) {
      setStep((prev) => prev + 1);
    }
  };

  const prevStep = () => setStep((prev) => prev - 1);

  const validateStep = (currentStep) => {
    const required = {
      1: ["warehouseName", "warehouseType", "ownerName", "ownerContact", "capacity", "pricePerMonth", "businessRegNo"],
      2: ["streetAddress", "city", "state", "zipCode", "country", "latitude", "longitude"],
      3: ["operatingHours"],
    };

    const fields = required[currentStep] || [];
    for (const field of fields) {
      if (!form[field]) {
        setError(`Please fill in ${field.replace(/([A-Z])/g, " $1").toLowerCase()}.`);
        return false;
      }
    }
    setError("");
    return true;
  };

  const handleSubmit = async () => {
    if (!validateStep(3)) return;

    setLoading(true);
    setError("");
    setSuccess(false);

    const token = localStorage.getItem("authToken");
    if (!token) {
      setError("Authentication required. Please log in.");
      setLoading(false);
      return;
    }

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        formData.append(key, value instanceof File ? value : String(value));
      }
    });

    try {
      await axios.post(`${API}/warehouses/create`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });

      setSuccess(true);
      setTimeout(() => {
        setForm({
          warehouseName: "",
          warehouseType: "",
          ownerName: "",
          ownerContact: "",
          capacity: "",
          businessRegNo: "",
          streetAddress: "",
          city: "",
          state: "",
          zipCode: "",
          country: "",
          contactEmail: userData.email,
          operatingHours: "",
          amenities: "",
          safetyCertifications: "",
          services: "",
          pricePerMonth: "",
          latitude: "",
          longitude: "",
          image: null,
          businessDoc: null,
          insuranceDoc: null,
          userId: userData.id,
          regStatus: "Pending",
        });
        setStep(1);
        setSuccess(false);
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to register warehouse.");
    } finally {
      setLoading(false);
    }
  };

  const renderStepIndicator = () => (
    <div className="flex justify-center mb-8">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className={`flex items-center ${i < 3 ? "flex-1" : ""}`}
        >
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
              step >= i
                ? "bg-[#0d6efd] text-white"
                : "bg-gray-200 text-gray-500"
            }`}
          >
            {i}
          </div>
          {i < 3 && (
            <div
              className={`h-1 flex-1 mx-2 transition-all ${
                step > i ? "bg-[#0d6efd]" : "bg-gray-200"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-indigo-50 px-4 py-8">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-6 md:p-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Warehouse className="h-12 w-12 text-[#0d6efd]" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Warehouse Registration</h1>
          <p className="text-gray-600 mt-2">List your warehouse in 3 easy steps</p>
        </div>

        {renderStepIndicator()}

        {/* Error/Success */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            {error}
          </div>
        )}
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Warehouse registered successfully!
          </div>
        )}

        {/* Step 1: Basic Details */}
        {step === 1 && (
          <div className="space-y-5">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-[#0d6efd]" />
              Basic Information
            </h2>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="relative">
                <Warehouse className="absolute top-3 left-3 text-[#0d6efd]" size={20} />
                <input
                  name="warehouseName"
                  type="text"
                  value={form.warehouseName}
                  onChange={handleChange}
                  placeholder="Warehouse Name *"
                  className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd] transition"
                  required
                />
              </div>

              <select
                name="warehouseType"
                value={form.warehouseType}
                onChange={handleChange}
                className="px-4 py-3 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd] bg-white"
                required
              >
                <option value="">Select Type *</option>
                <option value="Cold Storage">Cold Storage</option>
                <option value="Dry Storage">Dry Storage</option>
                <option value="General">General</option>
              </select>

              <div className="relative">
                <User className="absolute top-3 left-3 text-[#0d6efd]" size={20} />
                <input
                  name="ownerName"
                  type="text"
                  value={form.ownerName}
                  onChange={handleChange}
                  placeholder="Owner Name *"
                  className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                  required
                />
              </div>

              <div className="relative">
                <Phone className="absolute top-3 left-3 text-[#0d6efd]" size={20} />
                <input
                  name="ownerContact"
                  type="tel"
                  value={form.ownerContact}
                  onChange={handleChange}
                  placeholder="Contact Number *"
                  className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                  required
                />
              </div>

              <div className="relative">
                <Building2 className="absolute top-3 left-3 text-[#0d6efd]" size={20} />
                <input
                  name="capacity"
                  type="number"
                  value={form.capacity}
                  onChange={handleChange}
                  placeholder="Capacity (sq ft) *"
                  className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                  required
                />
              </div>

              <div className="relative">
                <DollarSign className="absolute top-3 left-3 text-[#0d6efd]" size={20} />
                <input
                  name="pricePerMonth"
                  type="number"
                  value={form.pricePerMonth}
                  onChange={handleChange}
                  placeholder="Price per Month *"
                  className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                  required
                />
              </div>

              <div className="relative md:col-span-2">
                <FileText className="absolute top-3 left-3 text-[#0d6efd]" size={20} />
                <input
                  name="businessRegNo"
                  type="text"
                  value={form.businessRegNo}
                  onChange={handleChange}
                  placeholder="Business Reg. No. *"
                  className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                  required
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Address */}
        {step === 2 && (
          <div className="space-y-5">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[#0d6efd]" />
              Location & Contact
            </h2>

            <div className="space-y-4">
              <input
                name="streetAddress"
                type="text"
                value={form.streetAddress}
                onChange={handleChange}
                placeholder="Street Address *"
                className="px-4 py-3 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                required
              />

              <div className="grid md:grid-cols-2 gap-4">
                <input
                  name="city"
                  type="text"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="City *"
                  className="px-4 py-3 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                  required
                />
                <input
                  name="state"
                  type="text"
                  value={form.state}
                  onChange={handleChange}
                  placeholder="State/Province *"
                  className="px-4 py-3 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                  required
                />
                <input
                  name="zipCode"
                  type="text"
                  value={form.zipCode}
                  onChange={handleChange}
                  placeholder="ZIP Code *"
                  className="px-4 py-3 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                  required
                />
                <input
                  name="country"
                  type="text"
                  value={form.country}
                  onChange={handleChange}
                  placeholder="Country *"
                  className="px-4 py-3 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                  required
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="relative">
                  <MapPin className="absolute top-3 left-3 text-[#0d6efd]" size={20} />
                  <input
                    name="latitude"
                    type="number"
                    step="any"
                    value={form.latitude}
                    onChange={handleChange}
                    placeholder="Latitude *"
                    className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                    required
                  />
                </div>
                <div className="relative">
                  <MapPin className="absolute top-3 left-3 text-[#0d6efd]" size={20} />
                  <input
                    name="longitude"
                    type="number"
                    step="any"
                    value={form.longitude}
                    onChange={handleChange}
                    placeholder="Longitude *"
                    className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                    required
                  />
                </div>
              </div>

              <div className="relative">
                <Mail className="absolute top-3 left-3 text-[#0d6efd]" size={20} />
                <input
                  name="contactEmail"
                  type="email"
                  value={form.contactEmail}
                  readOnly
                  className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg bg-gray-50 cursor-not-allowed"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Documents & Details */}
        {step === 3 && (
          <div className="space-y-5">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#0d6efd]" />
              Final Details & Documents
            </h2>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="relative">
                <Clock className="absolute top-3 left-3 text-[#0d6efd]" size={20} />
                <input
                  name="operatingHours"
                  type="text"
                  value={form.operatingHours}
                  onChange={handleChange}
                  placeholder="Operating Hours *"
                  className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                  required
                />
              </div>

              <div className="relative">
                <Shield className="absolute top-3 left-3 text-[#0d6efd]" size={20} />
                <input
                  name="amenities"
                  type="text"
                  value={form.amenities}
                  onChange={handleChange}
                  placeholder="Amenities (comma separated)"
                  className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                />
              </div>

              <div className="relative">
                <Award className="absolute top-3 left-3 text-[#0d6efd]" size={20} />
                <input
                  name="safetyCertifications"
                  type="text"
                  value={form.safetyCertifications}
                  onChange={handleChange}
                  placeholder="Certifications"
                  className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                />
              </div>

              <div className="relative">
                <Building2 className="absolute top-3 left-3 text-[#0d6efd]" size={20} />
                <input
                  name="services"
                  type="text"
                  value={form.services}
                  onChange={handleChange}
                  placeholder="Services Offered"
                  className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                />
              </div>
            </div>

            <div className="space-y-5 p-5 bg-gray-50 rounded-xl border border-gray-200">
              <div className="flex items-center gap-2 text-gray-700 font-medium">
                <Upload className="h-5 w-5 text-[#0d6efd]" />
                Upload Documents
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                    <ImageIcon className="h-4 w-4" />
                    Warehouse Image
                  </label>
                  <input
                    name="image"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-[#0d6efd] file:text-white hover:file:bg-blue-700"
                  />
                  {form.image && (
                    <p className="text-xs text-green-600 flex items-center gap-1">
                      <CheckCircle className="h-3 w-3" />
                      {form.image.name}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                    <FileText className="h-4 w-4" />
                    Business Reg. (PDF)
                  </label>
                  <input
                    name="businessDoc"
                    type="file"
                    accept="application/pdf"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-[#0d6efd] file:text-white hover:file:bg-blue-700"
                  />
                  {form.businessDoc && (
                    <p className="text-xs text-green-600 flex items-center gap-1">
                      <CheckCircle className="h-3 w-3" />
                      {form.businessDoc.name}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                    <FileCheck2 className="h-4 w-4" />
                    Insurance (PDF)
                  </label>
                  <input
                    name="insuranceDoc"
                    type="file"
                    accept="application/pdf"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-[#0d6efd] file:text-white hover:file:bg-blue-700"
                  />
                  {form.insuranceDoc && (
                    <p className="text-xs text-green-600 flex items-center gap-1">
                      <CheckCircle className="h-3 w-3" />
                      {form.insuranceDoc.name}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-10">
          {step > 1 && (
            <button
              onClick={prevStep}
              className="flex items-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition"
            >
              <ChevronLeft className="h-5 w-5" />
              Previous
            </button>
          )}

          <div className="flex-1" />

          {step < 3 ? (
            <button
              onClick={nextStep}
              className="flex items-center gap-2 bg-[#0d6efd] hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-lg transition shadow-sm"
            >
              Next
              <ChevronRight className="h-5 w-5" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-bold px-6 py-3 rounded-lg transition shadow-sm"
            >
              {loading ? (
                <>
                  <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="h-5 w-5" />
                  Submit Registration
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default WarehouseRegistrationWizard;