import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Search,
  UserRound,
  Mail,
  Phone,
  IndianRupee,
  ClipboardList,
} from "lucide-react";

import {
  getVendorBookings,
  acceptVendorBooking,
  rejectVendorBooking,
} from "../../services/vendorBookingService";

import type {
  VendorBooking,
  BookingFilter,
  BookingStatus,
} from "../../types/vendorBooking";

type RawBooking = Record<string, unknown>;

const readString = (
  item: RawBooking,
  keys: string[],
  fallback = "Not provided"
): string => {
  for (const key of keys) {
    const value = item[key];

    if (value !== null && value !== undefined && value !== "") {
      return String(value);
    }
  }

  return fallback;
};

const readNumber = (
  item: RawBooking,
  keys: string[],
  fallback = 0
): number => {
  for (const key of keys) {
    const value = item[key];

    if (typeof value === "number") return value;

    if (typeof value === "string" && value.trim() !== "") {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) return parsed;
    }
  }

  return fallback;
};

const normalizeBooking = (item: RawBooking): VendorBooking => {
  const rawStatus = readString(item, ["status"], "PENDING").toUpperCase();

  const allowedStatuses: BookingStatus[] = [
    "PENDING",
    "ACCEPTED",
    "REJECTED",
    "CANCELLED",
    "COMPLETED",
  ];

  const status = allowedStatuses.includes(rawStatus as BookingStatus)
    ? (rawStatus as BookingStatus)
    : "PENDING";

  const customer =
    typeof item.customer === "object" && item.customer !== null
      ? (item.customer as RawBooking)
      : {};

  const service =
    typeof item.service === "object" && item.service !== null
      ? (item.service as RawBooking)
      : {};

  const salon =
    typeof item.salon === "object" && item.salon !== null
      ? (item.salon as RawBooking)
      : {};

  return {
    id: readNumber(item, ["id", "bookingId"]),
    customerName: readString(
      item,
      ["customerName", "fullName", "name"],
      readString(customer, ["fullName", "name", "customerName"])
    ),
    customerEmail: readString(
      item,
      ["customerEmail", "email"],
      readString(customer, ["email"])
    ),
    customerPhone: readString(
      item,
      ["customerPhone", "phone", "phoneNumber"],
      readString(customer, ["phone", "phoneNumber"])
    ),
    salonName: readString(
      item,
      ["salonName"],
      readString(salon, ["name"])
    ),
    serviceName: readString(
      item,
      ["serviceName"],
      readString(service, ["name"])
    ),
    bookingDate: readString(item, ["bookingDate", "date"]),
    startTime: readString(item, ["startTime", "time"]),
    endTime: readString(item, ["endTime"]),
    price: readNumber(item, ["price", "servicePrice", "amount"]),
    status,
  };
};

const extractBookings = (data: unknown): VendorBooking[] => {
  let records: unknown[] = [];

  if (Array.isArray(data)) {
    records = data;
  } else if (typeof data === "object" && data !== null) {
    const response = data as Record<string, unknown>;

    if (Array.isArray(response.content)) {
      records = response.content;
    } else if (Array.isArray(response.data)) {
      records = response.data;
    } else if (Array.isArray(response.bookings)) {
      records = response.bookings;
    }
  }

  return records
    .filter(
      (item): item is RawBooking =>
        typeof item === "object" && item !== null
    )
    .map(normalizeBooking);
};

const statusStyles: Record<BookingStatus, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  ACCEPTED: "bg-emerald-50 text-emerald-700",
  REJECTED: "bg-red-50 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-600",
  COMPLETED: "bg-blue-50 text-blue-700",
};

export default function VendorBookingsPage() {
  const [bookings, setBookings] = useState<VendorBooking[]>([]);
  const [filter, setFilter] = useState<BookingFilter>("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [error, setError] = useState("");

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getVendorBookings();
      setBookings(extractBookings(response));
    } catch (err) {
      console.error("Failed to fetch vendor bookings:", err);
      setError("Unable to load bookings. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchBookings();
  }, [fetchBookings]);

  const handleAccept = async (bookingId: number) => {
    try {
      setActionLoading(bookingId);
      setError("");

      await acceptVendorBooking(bookingId);
      await fetchBookings();
    } catch (err) {
      console.error("Failed to accept booking:", err);
      setError("Unable to accept this booking.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (bookingId: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to reject this booking?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(bookingId);
      setError("");

      await rejectVendorBooking(bookingId);
      await fetchBookings();
    } catch (err) {
      console.error("Failed to reject booking:", err);
      setError("Unable to reject this booking.");
    } finally {
      setActionLoading(null);
    }
  };

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const matchesFilter =
        filter === "ALL" || booking.status === filter;

      const searchText = search.toLowerCase();

      const matchesSearch =
        booking.customerName.toLowerCase().includes(searchText) ||
        booking.serviceName.toLowerCase().includes(searchText) ||
        String(booking.id).includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [bookings, filter, search]);

  const pendingCount = bookings.filter(
    (booking) => booking.status === "PENDING"
  ).length;

  const acceptedCount = bookings.filter(
    (booking) => booking.status === "ACCEPTED"
  ).length;

  const completedCount = bookings.filter(
    (booking) => booking.status === "COMPLETED"
  ).length;

  const filters: BookingFilter[] = [
    "ALL",
    "PENDING",
    "ACCEPTED",
    "COMPLETED",
    "REJECTED",
    "CANCELLED",
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-5 md:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-green-950">
              Bookings
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage your salon appointments and customer requests.
            </p>
          </div>

          <button
            onClick={() => void fetchBookings()}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Pending Requests"
            value={pendingCount}
            icon={<Clock size={22} />}
          />

          <StatCard
            title="Accepted Bookings"
            value={acceptedCount}
            icon={<CheckCircle2 size={22} />}
          />

          <StatCard
            title="Completed Bookings"
            value={completedCount}
            icon={<CalendarDays size={22} />}
          />
        </div>

        {/* Search and Filters */}
        <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

            <div className="relative w-full lg:max-w-sm">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search customer or service..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {filters.map((item) => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    filter === item
                      ? "bg-green-950 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-emerald-50 hover:text-emerald-700"
                  }`}
                >
                  {item === "ALL"
                    ? "All"
                    : item.charAt(0) + item.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="rounded-2xl border border-gray-100 bg-white py-20 text-center">
            <RefreshCw
              size={30}
              className="mx-auto animate-spin text-emerald-600"
            />
            <p className="mt-4 text-sm text-gray-500">
              Loading bookings...
            </p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white py-20 text-center">
            <ClipboardList
              size={42}
              className="mx-auto text-gray-300"
            />

            <h3 className="mt-4 font-semibold text-gray-800">
              No bookings found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Bookings matching your selection will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => (
              <div
                key={booking.id}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md md:p-6"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row">

                  {/* Booking Information */}
                  <div className="flex-1">
                    <div className="mb-4 flex flex-wrap items-center gap-3">
                      <span className="text-sm font-bold text-green-950">
                        Booking #{booking.id}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[booking.status]}`}
                      >
                        {booking.status}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-gray-900">
                      {booking.serviceName}
                    </h3>

                    <div className="mt-4 grid grid-cols-1 gap-3 text-sm text-gray-600 sm:grid-cols-2">

                      <InfoItem
                        icon={<UserRound size={16} />}
                        label={booking.customerName}
                      />

                      <InfoItem
                        icon={<Mail size={16} />}
                        label={booking.customerEmail}
                      />

                      <InfoItem
                        icon={<Phone size={16} />}
                        label={booking.customerPhone}
                      />

                      <InfoItem
                        icon={<CalendarDays size={16} />}
                        label={booking.bookingDate}
                      />

                      <InfoItem
                        icon={<Clock size={16} />}
                        label={
                          booking.endTime !== "Not provided"
                            ? `${booking.startTime} - ${booking.endTime}`
                            : booking.startTime
                        }
                      />

                      <InfoItem
                        icon={<IndianRupee size={16} />}
                        label={`₹${booking.price}`}
                      />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col justify-between gap-4 border-t border-gray-100 pt-4 lg:w-48 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">

                    <div>
                      <p className="text-xs text-gray-400">
                        Booking status
                      </p>

                      <p className="mt-1 text-sm font-semibold text-gray-800">
                        {booking.status}
                      </p>
                    </div>

                    {booking.status === "PENDING" && (
                      <div className="flex gap-2 lg:flex-col">
                        <button
                          onClick={() => void handleAccept(booking.id)}
                          disabled={actionLoading === booking.id}
                          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50"
                        >
                          <CheckCircle2 size={16} />
                          Accept
                        </button>

                        <button
                          onClick={() => void handleReject(booking.id)}
                          disabled={actionLoading === booking.id}
                          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          <XCircle size={16} />
                          Reject
                        </button>
                      </div>
                    )}

                    {booking.status === "ACCEPTED" && (
                      <div className="rounded-xl bg-emerald-50 p-3 text-center text-xs font-medium text-emerald-700">
                        Booking accepted
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
          {icon}
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold text-green-950">
        {value}
      </p>
    </div>
  );
}

function InfoItem({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="shrink-0 text-emerald-700">{icon}</span>
      <span className="break-all">{label}</span>
    </div>
  );
}