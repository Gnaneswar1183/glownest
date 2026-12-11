import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  MapPin,
  Clock,
  Phone,
  ArrowLeft,
  Scissors,
  CalendarDays,
} from "lucide-react";

import {
  getSalonById,
  getSalonServices,
} from "../../services/salonService";

import type {
  Salon,
  SalonOffering,
} from "../../types/salon";

export default function SalonDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [salon, setSalon] = useState<Salon | null>(null);
  const [services, setServices] = useState<SalonOffering[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSalonDetails = async () => {
      if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
        setError("Invalid salon ID.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const salonId = Number(id);

        const [salonData, serviceData] = await Promise.all([
          getSalonById(salonId),
          getSalonServices(salonId),
        ]);

        setSalon(salonData);
        setServices(serviceData);
      } catch (err) {
        console.error("Salon Details Error:", err);
        setError("Unable to load salon details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchSalonDetails();
  }, [id]);

  const handleBookAppointment = (
    salonId: number,
    serviceId: number
  ) => {
    navigate(
      `/customer/bookings/new?salonId=${salonId}&serviceId=${serviceId}`
    );
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg text-gray-500">
          Loading salon details...
        </p>
      </div>
    );
  }

  if (error || !salon) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6">
        <h2 className="text-2xl font-bold text-green-950">
          Salon not found
        </h2>

        <p className="mt-3 text-gray-500">
          {error || "This salon may no longer be available."}
        </p>

        <button
          onClick={() => navigate("/salons")}
          className="mt-6 rounded-lg bg-green-950 px-6 py-3 font-semibold text-white hover:bg-green-800"
        >
          Back to Salons
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Salon Header */}

      <section className="bg-green-950 px-6 py-12 text-white">
        <div className="mx-auto max-w-7xl">
          {salon.imageUrl && (
            <div className="mb-10 overflow-hidden rounded-2xl">
              <img
                src={new URL(
                  salon.imageUrl,
                  import.meta.env.VITE_API_BASE_URL
                ).toString()}
                alt={salon.name}
                className="h-64 w-full object-cover md:h-96"
              />
            </div>
          )}

          <button
            onClick={() => navigate("/salons")}
            className="mb-8 flex items-center gap-2 text-emerald-300 transition hover:text-white"
          >
            <ArrowLeft size={18} />
            Back to Salons
          </button>

          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">

            <div>

              <span className="rounded-full bg-emerald-800 px-4 py-1 text-sm font-semibold text-emerald-100">
                {salon.category}
              </span>

              <h1 className="mt-5 text-4xl font-bold md:text-5xl">
                {salon.name}
              </h1>

              <p className="mt-4 max-w-2xl text-green-100">
                {salon.description}
              </p>

            </div>

            <div className="flex items-center gap-2 text-emerald-300">
              <Scissors size={22} />

              <span className="font-semibold">
                Professional Beauty Services
              </span>
            </div>

          </div>
        </div>
      </section>

      {/* Salon Information */}

      <section className="mx-auto max-w-7xl px-6 py-10">

        <div className="grid gap-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm md:grid-cols-3">

          <div className="flex items-start gap-3">
            <MapPin className="mt-1 text-emerald-700" size={22} />

            <div>
              <h3 className="font-semibold text-green-950">
                Location
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                {salon.address}, {salon.city}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="mt-1 text-emerald-700" size={22} />

            <div>
              <h3 className="font-semibold text-green-950">
                Opening Hours
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                {salon.openingTime} - {salon.closingTime}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Phone className="mt-1 text-emerald-700" size={22} />

            <div>
              <h3 className="font-semibold text-green-950">
                Contact
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                {salon.phone}
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* Available Services */}

      <section className="mx-auto max-w-7xl px-6 pb-16">

        <div className="mb-8">

          <p className="font-semibold uppercase tracking-widest text-emerald-700">
            What we offer
          </p>

          <h2 className="mt-2 text-3xl font-bold text-green-950">
            Available Services
          </h2>

          <p className="mt-2 text-gray-500">
            Choose a service and book your appointment.
          </p>

        </div>

        {services.length === 0 ? (

          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">

            <Scissors
              className="mx-auto text-gray-400"
              size={38}
            />

            <h3 className="mt-4 text-xl font-semibold text-green-950">
              No services available
            </h3>

            <p className="mt-2 text-gray-500">
              This salon has not added any services yet.
            </p>

          </div>

        ) : (

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

            {services.map((service) => (

              <div
                key={service.id}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100">
                  <Scissors
                    className="text-green-800"
                    size={23}
                  />
                </div>

                <h3 className="mt-5 text-xl font-bold text-green-950">
                  {service.name}
                </h3>

                <p className="mt-2 min-h-10 text-sm text-gray-500">
                  {service.description ||
                    "Professional salon service."}
                </p>

                <div className="mt-5 flex items-center justify-between">

                  <span className="text-2xl font-bold text-green-900">
                    ₹{service.price}
                  </span>

                  <span className="flex items-center gap-1 text-sm text-gray-500">
                    <Clock size={15} />
                    {service.durationMinutes} min
                  </span>

                </div>

                <button
                  onClick={() =>
                    handleBookAppointment(salon.id, service.id)
                  }
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-green-950 py-3 font-semibold text-white transition hover:bg-green-800"
                >
                  <CalendarDays size={18} />
                  Book Appointment
                </button>

              </div>

            ))}

          </div>

        )}

      </section>
    </div>
  );
}
