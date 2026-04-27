import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import PaymentForm from "../../../../components/PaymentForm";
import axios from "axios";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const PaymentPage = () => {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const token = localStorage.getItem("authToken");
        if (!token) throw new Error("Please log in first");

        // ✅ Correct backend path (NO /api prefix)
        const { data } = await axios.get(
          `http://localhost:5001/b2bWharehouse/bookings/${bookingId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (!data.booking) {
          setError("Booking not found or unauthorized");
          return;
        }

        setBooking(data.booking);
      } catch (err) {
        console.error("Error fetching booking:", err);
        setError("Unable to load booking. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [bookingId]);

  if (loading)
    return <div className="p-6 text-gray-600 text-center">Loading booking…</div>;

  if (error)
    return <div className="p-6 text-red-600 text-center">{error}</div>;

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-50">
      <div className="bg-white shadow-md p-6 rounded-lg w-full max-w-md">
        <h2 className="text-2xl font-semibold mb-4 text-gray-800">
          Complete Payment
        </h2>

        <Elements stripe={stripePromise}>
          <PaymentForm
            booking={booking}
            onSuccess={() =>
              navigate(`/customer/payment-success?bookingId=${booking._id}`)
            }
          />
        </Elements>
      </div>
    </div>
  );
};

export default PaymentPage;
