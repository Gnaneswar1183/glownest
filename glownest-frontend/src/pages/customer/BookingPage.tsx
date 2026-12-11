import { useEffect, useState } from "react";

import {
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import {
  CalendarDays,
  Clock,
  MapPin,
  ArrowLeft,
  CheckCircle,
  Scissors,
} from "lucide-react";

import { getSalonById, getSalonServices } from "../../services/salonService";

import { createBooking } from "../../services/bookingService";

import type {
  Salon,
  SalonOffering,
} from "../../types/salon";

export default function BookingPage() {
  const navigate = useNavigate();

  const [searchParams] = useSearchParams();

  const salonId = Number(searchParams.get("salonId"));
  const initialServiceId = Number(searchParams.get("serviceId"));

  const [salon, setSalon] = useState<Salon | null>(null);

  const [services, setServices] = useState<SalonOffering[]>([]);

  const [selectedService, setSelectedService] = useState<number>(
    initialServiceId || 0
  );

  const [bookingDate, setBookingDate] = useState("");
  const [startTime, setStartTime] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const today = new Date().toLocaleDateString("en-CA");

  useEffect(() => {
    const fetchBookingDetails = async () => {
      if (!salonId || Number.isNaN(salonId)) {
        setError("Invalid salon information.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        const [salonData, serviceData] = await Promise.all([
          getSalonById(salonId),
          getSalonServices(salonId),
        ]);

        setSalon(salonData);

        setServices(serviceData);

        if (
          initialServiceId &&
          serviceData.some(
            (service) => service.id === initialServiceId
          )
        ) {
          setSelectedService(initialServiceId);
        } else if (serviceData.length > 0) {
          setSelectedService(serviceData[0].id);
        }
      } catch (err) {
        console.error("Booking details error:", err);
        setError("Unable to load salon information.");
      } finally {
        setLoading(false);
      }
    };

    fetchBookingDetails();
  }, [salonId, initialServiceId]);

  const selectedServiceDetails = services.find(
    (service) => service.id === selectedService
  );

  const handleBooking = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");

    if (!selectedService || !bookingDate || !startTime) {
      setError("Please complete all booking details.");
      return;
    }

    if (bookingDate < today) {
      setError("Please select a future date.");
      return;
    }

    const selectedDateTime = new Date(
      `${bookingDate}T${startTime}`
    );

    if (selectedDateTime <= new Date()) {
      setError("Please select a future time.");
      return;
    }

    try {
      setSubmitting(true);

      await createBooking({
        salonId,
        serviceId: selectedService,
        bookingDate,
        startTime,
      });

      setSuccess(true);
    } catch (err: any) {
      console.error("Booking error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to create booking. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-lg text-gray-500">
          Loading booking details...
        </p>
      </div>
    );
  }

  if (success) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-6">
        <div className="w-full max-w-lg rounded-2xl bg-white p-10 text-center shadow-lg">

          <CheckCircle
            size={65}
            className="mx-auto text-emerald-600"
          />

          <h1 className="mt-6 text-3xl font-bold text-green-950">
            Booking Confirmed!
          </h1>

          <p className="mt-3 text-gray-500">
            Your appointment request has been submitted successfully.
            The salon will review your booking.
          </p>

          <div className="mt-7 rounded-xl bg-emerald-50 p-5 text-left">

            <p className="font-semibold text-green-950">
              {salon?.name}
            </p>

            <p className="mt-2 text-sm text-gray-600">
              {selectedServiceDetails?.name}
            </p>

            <p className="mt-2 text-sm text-gray-600">
              {bookingDate} at {startTime}
            </p>

            <p className="mt-3 font-bold text-green-900">
              ₹{selectedServiceDetails?.price}
            </p>

            <span className="mt-4 inline-block rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-800">
              PENDING APPROVAL
            </span>

          </div>

          <button
            onClick={() => navigate("/customer/bookings")}
            className="mt-7 w-full rounded-lg bg-green-950 py-3 font-semibold text-white hover:bg-green-800"
          >
            View My Bookings
          </button>

          <button
            onClick={() => navigate("/salons")}
            className="mt-3 w-full rounded-lg border border-gray-200 py-3 font-semibold text-gray-700 hover:bg-gray-50"
          >
            Explore More Salons
          </button>

        </div>
      </div>
    );
  }

  if (!salon || error && !services.length) {
    return (
      <div className="p-10 text-center">
        <p className="text-red-600">
          {error || "Salon not found."}
        </p>

        <button
          onClick={() => navigate("/salons")}
          className="mt-5 rounded-lg bg-green-950 px-5 py-2 text-white"
        >
          Back to Salons
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-emerald-50 px-5 py-12">

      <div className="mx-auto max-w-5xl">

        <button
          onClick={() => navigate(-1)}
          className="mb-7 flex items-center gap-2 text-sm font-semibold text-green-900"
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <div className="grid gap-8 lg:grid-cols-3">

          {/* Booking Form */}

          <div className="rounded-2xl bg-white p-8 shadow-sm lg:col-span-2">

            <h1 className="text-3xl font-bold text-green-950">
              Book Your Appointment
            </h1>

            <p className="mt-2 text-gray-500">
              Choose your service, date and preferred time.
            </p>

            <form
              onSubmit={handleBooking}
              className="mt-8 space-y-7"
            >

              {/* Service Selection */}

              <div>

                <label className="mb-3 block font-semibold text-gray-800">
                  Select Service
                </label>

                <div className="space-y-3">

                  {services.map((service) => (
                    <button
                      type="button"
                      key={service.id}
                      onClick={() => setSelectedService(service.id)}
                      className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition ${
                        selectedService === service.id
                          ? "border-emerald-700 bg-emerald-50"
                          : "border-gray-200 hover:border-emerald-400"
                      }`}
                    >

                      <div className="flex items-center gap-3">

                        <Scissors className="text-emerald-700" />

                        <div>
                          <p className="font-semibold text-gray-900">
                            {service.name}
                          </p>

                          <p className="mt-1 text-sm text-gray-500">
                            {service.durationMinutes} minutes
                          </p>
                        </div>

                      </div>

                      <div className="text-right">

                        <p className="font-bold text-green-950">
                          ₹{service.price}
                        </p>

                        {selectedService === service.id && (
                          <p className="text-xs font-semibold text-emerald-700">
                            Selected
                          </p>
                        )}

                      </div>

                    </button>
                  ))}

                </div>

                {services.length === 0 && (
                  <p className="text-sm text-red-500">
                    No services are currently available.
                  </p>
                )}

              </div>

              {/* Date Selection */}

              <div>

                <label className="mb-3 block font-semibold text-gray-800">
                  Appointment Date
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3">

                  <CalendarDays className="text-emerald-700" />

                  <input
                    type="date"
                    min={today}
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    required
                    className="w-full outline-none"
                  />

                </div>

              </div>

              {/* Time Selection */}

              <div>

                <label className="mb-3 block font-semibold text-gray-800">
                  Appointment Time
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3">

                  <Clock className="text-emerald-700" />

                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                    className="w-full outline-none"
                  />

                </div>

                <p className="mt-2 text-xs text-gray-500">
                  Your selected time will be checked against the salon's availability.
                </p>

              </div>

              {error && (
                <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || services.length === 0}
                className="w-full rounded-xl bg-green-950 py-4 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting
                  ? "Creating Booking..."
                  : "Confirm Appointment"}
              </button>

            </form>

          </div>

          {/* Salon Summary */}

          <div className="h-fit rounded-2xl bg-white p-6 shadow-sm">

            <h2 className="text-xl font-bold text-green-950">
              Booking Summary
            </h2>

            <div className="mt-5">

              <p className="text-lg font-semibold text-gray-900">
                {salon.name}
              </p>

              <div className="mt-3 flex items-start gap-2 text-sm text-gray-500">
                <MapPin size={17} className="mt-0.5 shrink-0" />
                <span>
                  {salon.address}, {salon.city}
                </span>
              </div>

            </div>

            <hr className="my-6 border-gray-100" />

            <div className="space-y-4">

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-gray-500">
                  Service
                </span>

                <span className="font-semibold text-gray-900">
                  {selectedServiceDetails?.name || "Not selected"}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-500">
                  Duration
                </span>

                <span className="font-semibold text-gray-900">
                  {selectedServiceDetails?.durationMinutes
                    ? `${selectedServiceDetails.durationMinutes} min`
                    : "-"}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-500">
                  Date
                </span>

                <span className="font-semibold text-gray-900">
                  {bookingDate || "-"}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-500">
                  Time
                </span>

                <span className="font-semibold text-gray-900">
                  {startTime || "-"}
                </span>
              </div>

            </div>

            <hr className="my-6 border-gray-100" />

            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-700">
                Total
              </span>

              <span className="text-2xl font-bold text-green-950">
                ₹{selectedServiceDetails?.price ?? 0}
              </span>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}