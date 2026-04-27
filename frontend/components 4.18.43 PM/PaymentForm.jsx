import { useState } from "react";
import axios from "axios";

const PaymentForm = ({ booking, onSuccess }) => {
  const [currency, setCurrency] = useState("USD");
  const [loading, setLoading] = useState(false);

  if (!booking)
    return <div className="p-4 text-gray-600 text-center">Loading booking…</div>;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem("authToken");
      if (!token) throw new Error("Please login again");

      // ✅ Dummy payment request
      await axios.post(
        "http://localhost:5001/api/payments/create",
        { bookingId: booking._id, currency },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // ✅ Create order after payment
      await axios.post(
        "http://localhost:5001/api/orders/create-from-booking",
        { bookingId: booking._id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Payment + Order created successfully!");
      onSuccess?.();
    } catch (err) {
      alert(err.response?.data?.message || "Payment failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 border rounded bg-white shadow">
      <h3 className="font-bold mb-2 text-gray-800">
        Pay {booking.totalPrice} {currency}
      </h3>

      <select
        value={currency}
        onChange={(e) => setCurrency(e.target.value)}
        className="border p-2 rounded w-full mb-3"
      >
        <option value="USD">USD</option>
        <option value="PKR">PKR</option>
        <option value="EUR">EUR</option>
        <option value="GBP">GBP</option>
      </select>

      <button
        disabled={loading}
        className="w-full bg-blue-600 text-white py-2 rounded"
      >
        {loading ? "Processing..." : `Confirm Dummy Payment in ${currency}`}
      </button>
    </form>
  );
};

export default PaymentForm;
