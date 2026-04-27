import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import api from "../../../services/api";
import { CheckCircle, AlertCircle, Loader2 } from "lucide-react";

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("processing");
  const [order, setOrder] = useState(null);
  const [message, setMessage] = useState("");

  const bookingId = searchParams.get("bookingId");

  useEffect(() => {
    if (!bookingId) {
      setStatus("error");
      setMessage("Invalid payment link.");
      return;
    }

    const createOrder = async () => {
      try {
        setStatus("processing");
        setMessage("Creating your order...");

        const token = localStorage.getItem("authToken");
        if (!token) throw new Error("Not logged in");

        const res = await api.post(
          "/orders/create-from-booking",
          { bookingId },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        setOrder(res.data.order);
        setStatus("success");
        setMessage("Order created successfully!");
      } catch (err) {
        console.error("Order creation failed:", err);
        setStatus("error");
        setMessage(err.response?.data?.message || "Failed to create order.");
      }
    };

    createOrder();
  }, [bookingId]);

  const handleViewOrders = () => navigate("/customer/orders");
  const handleContinueShopping = () =>
    navigate("/customer/all-warehouses-customer");

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
        {status === "processing" && (
          <>
            <Loader2 className="w-16 h-16 mx-auto text-blue-600 animate-spin" />
            <h1 className="text-2xl font-bold text-gray-800 mt-4">
              Processing Payment...
            </h1>
            <p className="text-gray-600 mt-2">{message}</p>
          </>
        )}

        {status === "success" && (
          <>
            <CheckCircle className="w-20 h-20 mx-auto text-green-600" />
            <h1 className="text-3xl font-bold text-gray-800 mt-4">
              Payment Successful!
            </h1>
            <p className="text-gray-600 mt-2">
              Your payment has been processed and the order has been created.
            </p>

            {order && (
              <div className="mt-6 p-4 bg-green-50 rounded-lg text-left">
                <p className="text-sm font-semibold text-green-800">
                  Order Details:
                </p>
                <p className="text-sm text-gray-700">
                  Order ID:{" "}
                  <span className="font-mono">{order.orderNumber}</span>
                </p>
                <p className="text-sm text-gray-700">
                  Amount:{" "}
                  <span className="font-semibold">
                    ${order.totalAmount.toFixed(2)}
                  </span>
                </p>
                <p className="text-sm text-gray-700">
                  Status:{" "}
                  <span className="text-green-600 font-semibold">
                    {order.status.toUpperCase()}
                  </span>
                </p>
              </div>
            )}

            <div className="mt-8 flex gap-3 justify-center">
              <button
                onClick={handleViewOrders}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
              >
                View My Orders
              </button>
              <button
                onClick={handleContinueShopping}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
              >
                Continue Shopping
              </button>
            </div>
          </>
        )}

        {status === "error" && (
          <>
            <AlertCircle className="w-20 h-20 mx-auto text-red-600" />
            <h1 className="text-3xl font-bold text-gray-800 mt-4">
              Payment Failed
            </h1>
            <p className="text-red-600 mt-2">{message}</p>
            <button
              onClick={() => navigate(`/customer/payment/${bookingId}`)}
              className="mt-6 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
            >
              Try Again
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentSuccess;
