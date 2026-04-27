// src/pages/customer/SupportCenter.jsx
import React, { useEffect, useState } from "react";
import api from "../../services/api";
import {
  Headset,
  Plus,
  Send,
  X,
  AlertCircle,
  CheckCircle,
  Clock,
  MessageSquare,
  Tag,
} from "lucide-react";

const SupportCenter = () => {
  const [tickets, setTickets] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    subject: "",
    description: "",
    category: "general",
    orderId: "",
  });

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/support/tickets");
      setTickets(data || []);
    } catch (err) {
      alert("Failed to load tickets");
    } finally {
      setLoading(false);
    }
  };

  const createTicket = async () => {
    if (!form.subject || !form.description) {
      alert("Subject and description are required.");
      return;
    }

    try {
      setSubmitting(true);
      await api.post("/support/tickets", form);
      setShowForm(false);
      setForm({ subject: "", description: "", category: "general", orderId: "" });
      fetchTickets();
    } catch (err) {
      alert("Failed to create ticket: " + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case "open":
        return { icon: Clock, color: "text-yellow-700", bg: "bg-yellow-100" };
      case "in-progress":
        return { icon: AlertCircle, color: "text-blue-700", bg: "bg-blue-100" };
      case "resolved":
        return { icon: CheckCircle, color: "text-green-700", bg: "bg-green-100" };
      default:
        return { icon: MessageSquare, color: "text-gray-700", bg: "bg-gray-100" };
    }
  };

  const getPriorityConfig = (priority) => {
    switch (priority) {
      case "urgent":
        return { color: "text-red-700", bg: "bg-red-100" };
      case "high":
        return { color: "text-orange-700", bg: "bg-orange-100" };
      default:
        return { color: "text-gray-700", bg: "bg-gray-100" };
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <Headset className="h-8 w-8 text-[#0d6efd]" />
          <h1 className="text-3xl font-bold text-gray-900">Support Center</h1>
        </div>
        <div className="text-sm text-gray-500">
          Customer > Support
        </div>
      </div>

      {/* Create Ticket Button */}
      <div className="flex justify-end">
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-[#0d6efd] hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-lg transition shadow-sm"
        >
          <Plus className="h-4 w-4" />
          New Ticket
        </button>
      </div>

      {/* Create Ticket Form */}
      {showForm && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-[#0d6efd]" />
              Create Support Ticket
            </h3>
            <button
              onClick={() => setShowForm(false)}
              className="text-gray-500 hover:text-gray-700 transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-4">
            <input
              type="text"
              placeholder="Subject *"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd] transition"
            />

            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd] bg-white"
            >
              <option value="general">General Inquiry</option>
              <option value="order-issue">Order Issue</option>
              <option value="payment">Payment</option>
              <option value="shipment">Shipment</option>
              <option value="inventory">Inventory</option>
            </select>

            <input
              type="text"
              placeholder="Related Order ID (optional)"
              value={form.orderId}
              onChange={(e) => setForm({ ...form, orderId: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd] transition"
            />

            <textarea
              placeholder="Describe your issue in detail... *"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd] resize-none transition"
            />

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowForm(false)}
                className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition"
              >
                Cancel
              </button>
              <button
                onClick={createTicket}
                disabled={submitting}
                className="flex items-center gap-2 bg-[#0d6efd] hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold px-5 py-2.5 rounded-lg transition shadow-sm"
              >
                {submitting ? (
                  <>
                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit Ticket
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tickets List */}
      {tickets.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 text-center">
          <Headset className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 font-medium">No support tickets yet.</p>
          <p className="text-sm text-gray-500 mt-1">Click "New Ticket" to get help.</p>
        </div>
      ) : (
        <div className="grid gap-5">
          {tickets.map((t) => {
            const status = getStatusConfig(t.status);
            const priority = getPriorityConfig(t.priority);
            const StatusIcon = status.icon;

            return (
              <div
                key={t._id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-all duration-200"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-sm text-gray-500">#{t.ticketNumber}</span>
                      <span className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${priority.bg} ${priority.color}`}>
                        <Tag className="h-3 w-3" />
                        {t.priority.toUpperCase()}
                      </span>
                    </div>
                    <h4 className="font-semibold text-gray-900 text-lg">{t.subject}</h4>
                    {t.orderId && (
                      <p className="text-sm text-gray-600 mt-1">
                        Order: <span className="font-medium">#{t.orderId}</span>
                      </p>
                    )}
                  </div>

                  <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${status.bg} ${status.color}`}>
                    <StatusIcon className="h-3.5 w-3.5" />
                    {t.status.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                  </div>
                </div>

                <p className="text-sm text-gray-600 mt-3 line-clamp-2">
                  {t.description}
                </p>

                <p className="text-xs text-gray-500 mt-3">
                  Opened on {new Date(t.createdAt).toLocaleDateString()} at{" "}
                  {new Date(t.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SupportCenter;