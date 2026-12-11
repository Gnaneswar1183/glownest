import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import {
  CalendarDays,
  Clock,
  MapPin,
  XCircle,
  RefreshCw,
} from "lucide-react";

import {
  getCustomerBookings,
  cancelBooking,
} from "../../services/bookingService";

import type {
  Booking,
  BookingStatus,
} from "../../types/booking";

const statusStyles: Record<BookingStatus, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  ACCEPTED: "bg-emerald-100 text-emerald-800",
  REJECTED: "bg-red-100 text-red-800",
  CANCELLED: "bg-gray-100 text-gray-700",
  COMPLETED: "bg-blue-100 text-blue-800",
};

export default function MyBookingsPage() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState<Booking[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [cancellingId, setCancellingId] = useState<number | null>(null);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getCustomerBookings();

      setBookings(data);
    } catch (err) {
      console.error("Bookings error:", err);
      setError("Unable to load your bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);

      await cancelBooking(bookingId);

      await fetchBookings();
    } catch (err: any) {
      console.error("Cancel booking error:", err);

      window.alert(
        err.response?.data?.message ||
          "Unable to cancel this booking."
      );
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-500">
          Loading your bookings...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-emerald-50 px-5 py-12">

      <div className="mx-auto max-w-6xl">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>
            <h1 className="text-3xl font-bold text-green-950">
              My Bookings
            </h1>

            <p className="mt-2 text-gray-500">
              Manage and track your salon appointments.
            </p>
          </div>

          <button
            onClick={fetchBookings}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

        </div>

        {error && (
          <div className="mt-7 rounded-lg bg-red-50 p-4 text-red-600">
            {error}
          </div>
        )}

        {!error && bookings.length === 0 && (
          <div className="mt-10 rounded-2xl bg-white p-12 text-center shadow-sm">

            <CalendarDays
              size={55}
              className="mx-auto text-emerald-700"
            />

            <h2 className="mt-5 text-2xl font-bold text-green-950">
              No Bookings Yet
            </h2>

            <p className="mt-3 text-gray-500">
              You haven't booked any salon appointments yet.
            </p>

            <button
              onClick={() => navigate("/salons")}
              className="mt-7 rounded-lg bg-green-950 px-7 py-3 font-semibold text-white hover:bg-green-800"
            >
              Explore Salons
            </button>

          </div>
        )}

        <div className="mt-8 space-y-5">

          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="rounded-2xl bg-white p-6 shadow-sm"
            >

              <div className="flex flex-wrap items-start justify-between gap-4">

                <div>

                  <h2 className="text-xl font-bold text-green-950">
                    {booking.salonName}
                  </h2>

                  <p className="mt-2 font-medium text-gray-700">
                    {booking.serviceName}
                  </p>

                </div>

                <span
                  className={`rounded-full px-4 py-2 text-xs font-bold ${statusStyles[booking.status]}`}
                >
                  {booking.status}
                </span>

              </div>

              <div className="mt-6 grid gap-5 border-t border-gray-100 pt-5 sm:grid-cols-3">

                <div className="flex items-center gap-3">

                  <CalendarDays
                    className="text-emerald-700"
                    size={20}
                  />

                  <div>
                    <p className="text-xs text-gray-400">
                      Appointment Date
                    </p>

                    <p className="font-semibold text-gray-800">
                      {booking.bookingDate}
                    </p>
                  </div>

                </div>

                <div className="flex items-center gap-3">

                  <Clock
                    className="text-emerald-700"
                    size={20}
                  />

                  <div>
                    <p className="text-xs text-gray-400">
                      Appointment Time
                    </p>

                    <p className="font-semibold text-gray-800">
                      {booking.startTime} - {booking.endTime}
                    </p>
                  </div>

                </div>

                <div className="flex items-center gap-3">

                  <MapPin
                    className="text-emerald-700"
                    size={20}
                  />

                  <div>
                    <p className="text-xs text-gray-400">
                      Booking Amount
                    </p>

                    <p className="font-semibold text-gray-800">
                      ₹{booking.price}
                    </p>
                  </div>

                </div>

              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-5">

                <p className="text-sm text-gray-500">
                  Booking ID: #{booking.id}
                </p>

                {(booking.status === "PENDING" ||
                  booking.status === "ACCEPTED") && (
                  <button
                    onClick={() => handleCancel(booking.id)}
                    disabled={cancellingId === booking.id}
                    className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <XCircle size={17} />

                    {cancellingId === booking.id
                      ? "Cancelling..."
                      : "Cancel Booking"}
                  </button>
                )}

              </div>

            </div>
          ))}

        </div>

      </div>

    </div>
  );
}