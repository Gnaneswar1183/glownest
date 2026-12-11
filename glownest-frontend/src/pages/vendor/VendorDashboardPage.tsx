import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";

import {
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  ClipboardList,
  UserRound,
  IndianRupee,
} from "lucide-react";

import { getVendorBookings } from "../../services/vendorBookingService";
import type {
  VendorBooking,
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
    salonName: readString(item, ["salonName"]),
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

export default function VendorDashboardPage() {
  const [bookings, setBookings] = useState<VendorBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getVendorBookings();
      setBookings(extractBookings(response));
    } catch (err) {
      console.error("Failed to fetch dashboard bookings:", err);
      setError("Unable to load dashboard statistics. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchBookings();

    const handleFocus = () => {
      void fetchBookings();
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [fetchBookings]);

  const totalCount = bookings.length;

  const pendingCount = bookings.filter(
    (booking) => booking.status === "PENDING"
  ).length;

  const acceptedCount = bookings.filter(
    (booking) => booking.status === "ACCEPTED"
  ).length;

  const rejectedCount = bookings.filter(
    (booking) => booking.status === "REJECTED"
  ).length;

  const recentBookings = bookings.slice(0, 5);

  const stats = [
    {
      title: "Total Bookings",
      value: totalCount,
      icon: CalendarDays,
    },
    {
      title: "Pending Bookings",
      value: pendingCount,
      icon: Clock,
    },
    {
      title: "Accepted Bookings",
      value: acceptedCount,
      icon: CheckCircle2,
    },
    {
      title: "Rejected Bookings",
      value: rejectedCount,
      icon: XCircle,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-5 md:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-green-950">
              Dashboard
            </h1>

            <p className="mt-2 text-gray-500">
              Welcome back! Here's an overview of your salon.
            </p>
          </div>

          <button
            onClick={() => void fetchBookings()}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Statistics */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(({ title, value, icon: Icon }) => (
            <div
              key={title}
              className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{title}</p>
                <Icon size={22} className="text-emerald-700" />
              </div>

              <h2 className="mt-4 text-3xl font-bold text-green-950">
                {loading ? "..." : value}
              </h2>
            </div>
          ))}
        </div>

        {/* Recent Bookings */}
        <div className="mt-8 rounded-xl border border-gray-100 bg-white p-6 shadow-sm md:p-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-green-950">
                Recent Bookings
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Your latest customer appointments.
              </p>
            </div>

            <ClipboardList size={24} className="text-emerald-700" />
          </div>

          {loading ? (
            <div className="py-12 text-center">
              <RefreshCw
                size={28}
                className="mx-auto animate-spin text-emerald-600"
              />
              <p className="mt-3 text-sm text-gray-500">
                Loading bookings...
              </p>
            </div>
          ) : recentBookings.length === 0 ? (
            <div className="py-12 text-center">
              <ClipboardList
                size={40}
                className="mx-auto text-gray-300"
              />

              <p className="mt-4 text-gray-500">
                No bookings available yet.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {recentBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-gray-100 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="font-semibold text-green-950">
                      {booking.serviceName}
                    </h3>

                    <div className="mt-2 flex flex-wrap gap-4 text-sm text-gray-500">
                      <InfoItem
                        icon={<UserRound size={15} />}
                        label={booking.customerName}
                      />

                      <InfoItem
                        icon={<CalendarDays size={15} />}
                        label={booking.bookingDate}
                      />

                      <InfoItem
                        icon={<IndianRupee size={15} />}
                        label={`₹${booking.price}`}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[booking.status]}`}
                    >
                      {booking.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoItem({
  icon,
  label,
}: {
  icon: ReactNode;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-emerald-700">{icon}</span>
      <span>{label}</span>
    </div>
  );
}