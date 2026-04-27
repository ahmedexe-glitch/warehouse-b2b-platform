// src/pages/customer/SecuritySettings.jsx
import React, { useState, useEffect } from "react";
import api from "../../services/api";
import {
  Shield,
  Smartphone,
  Download,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle,
  Lock,
  FileText,
  Clock,
} from "lucide-react";

const SecuritySettings = () => {
  const [qrCode, setQrCode] = useState("");
  const [token, setToken] = useState("");
  const [logs, setLogs] = useState([]);
  const [loading2FA, setLoading2FA] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  const enable2FA = async () => {
    try {
      setLoading2FA(true);
      setError("");
      const res = await api.post("/security/2fa/enable");
      setQrCode(res.data.qrCode);
    } catch (err) {
      setError("Failed to enable 2FA: " + (err.response?.data?.message || err.message));
    } finally {
      setLoading2FA(false);
    }
  };

  const verifyToken = async () => {
    if (!token || token.length !== 6) {
      setError("Enter a valid 6-digit code.");
      return;
    }

    try {
      setVerifying(true);
      setError("");
      await api.post("/security/2fa/verify", { token });
      alert("2FA enabled successfully!");
      setQrCode("");
      setToken("");
    } catch (err) {
      setError("Invalid code. Try again.");
    } finally {
      setVerifying(false);
    }
  };

  const fetchLogs = async () => {
    try {
      setLoadingLogs(true);
      setError("");
      const res = await api.get("/security/audit-logs");
      setLogs(res.data || []);
    } catch (err) {
      setError("Failed to load logs: " + (err.response?.data?.message || err.message));
    } finally {
      setLoadingLogs(false);
    }
  };

  const exportGDPR = async () => {
    try {
      setExporting(true);
      setError("");
      const res = await api.get("/security/gdpr-report");
      const blob = new Blob([JSON.stringify(res.data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `gdpr-report-${new Date().toISOString().split("T")[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError("Export failed: " + (err.response?.data?.message || err.message));
    } finally {
      setExporting(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Shield className="h-8 w-8 text-[#0d6efd]" />
          <h1 className="text-3xl font-bold text-gray-900">Security Settings</h1>
        </div>
        <div className="text-sm text-gray-500">
          Customer > Security
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-5 py-3 rounded-xl flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          {error}
        </div>
      )}

      {/* 2FA & GDPR Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* 2FA Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Smartphone className="h-5 w-5 text-[#0d6efd]" />
            <h3 className="text-lg font-semibold text-gray-800">Two-Factor Authentication</h3>
          </div>

          {!qrCode ? (
            <div className="space-y-3">
              <p className="text-sm text-gray-600">
                Add an extra layer of security with authenticator apps like Google Authenticator.
              </p>
              <button
                onClick={enable2FA}
                disabled={loading2FA}
                className="w-full bg-[#0d6efd] hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-2.5 rounded-lg transition flex items-center justify-center gap-2"
              >
                {loading2FA ? (
                  <>
                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                    Enabling...
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    Enable 2FA
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-center">
                <img src={qrCode} alt="2FA QR Code" className="w-48 h-48 border rounded-lg" />
              </div>
              <p className="text-sm text-gray-600 text-center">
                Scan with your authenticator app
              </p>
              <input
                type="text"
                placeholder="Enter 6-digit code"
                value={token}
                onChange={(e) => setToken(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-center text-lg font-mono focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                maxLength={6}
              />
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setQrCode("");
                    setToken("");
                  }}
                  className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg hover:bg-gray-50 font-medium transition"
                >
                  Cancel
                </button>
                <button
                  onClick={verifyToken}
                  disabled={verifying || token.length !== 6}
                  className="flex-1 bg-[#0d6efd] hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-2.5 rounded-lg transition flex items-center justify-center gap-2"
                >
                  {verifying ? (
                    <>
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      Verify
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* GDPR Export Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="h-5 w-5 text-[#0d6efd]" />
            <h3 className="text-lg font-semibold text-gray-800">GDPR Data Export</h3>
          </div>

          <p className="text-sm text-gray-600 mb-4">
            Download a complete copy of your personal data for privacy and compliance.
          </p>

          <button
            onClick={exportGDPR}
            disabled={exporting}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-bold py-2.5 rounded-lg transition flex items-center justify-center gap-2"
          >
            {exporting ? (
              <>
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                Download My Data
              </>
            )}
          </button>
        </div>
      </div>

      {/* Audit Logs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-[#0d6efd]" />
            <h3 className="text-lg font-semibold text-gray-800">Security Audit Logs</h3>
          </div>
          <button
            onClick={fetchLogs}
            disabled={loadingLogs}
            className="flex items-center gap-2 text-sm font-medium text-[#0d6efd] hover:text-blue-700 transition"
          >
            <RefreshCw className={`h-4 w-4 ${loadingLogs ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {logs.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Shield className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p>No activity recorded yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    IP Address
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {log.action}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-600">
                      {log.ipAddress}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          log.status === "success"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {log.status === "success" ? (
                          <CheckCircle className="h-3 w-3" />
                        ) : (
                          <XCircle className="h-3 w-3" />
                        )}
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default SecuritySettings;