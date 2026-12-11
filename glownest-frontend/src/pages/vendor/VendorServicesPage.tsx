import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Plus,
  Search,
  Scissors,
  Clock,
  IndianRupee,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  Sparkles,
  AlertCircle,
} from "lucide-react";

import {
  getVendorServices,
  createVendorService,
  updateVendorService,
  deleteVendorService,
} from "../../services/vendorService";

import type {
  VendorService,
  VendorServiceRequest,
} from "../../types/vendorService";

const categories = [
  "Hair",
  "Skin",
  "Nails",
  "Makeup",
  "Spa",
  "Massage",
  "Other",
];

const emptyForm: VendorServiceRequest = {
  name: "",
  description: "",
  price: 0,
  durationMinutes: 30,
  category: "Hair",
};

export default function VendorServicesPage() {
  const [services, setServices] = useState<VendorService[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] =
    useState<VendorService | null>(null);

  const [form, setForm] = useState<VendorServiceRequest>(emptyForm);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getVendorServices();
      setServices(response);
    } catch (err) {
      console.error("Failed to load services:", err);
      setError("Unable to load services. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchServices();
  }, [fetchServices]);

  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      const matchesSearch =
        service.name.toLowerCase().includes(search.toLowerCase()) ||
        service.category.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === "ALL" ||
        service.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [services, search, categoryFilter]);

  const activeCount = services.filter(
    (service) => service.active
  ).length;

  const openAddModal = () => {
    setEditingService(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (service: VendorService) => {
    setEditingService(service);

    setForm({
      name: service.name,
      description: service.description ?? "",
      price: service.price,
      durationMinutes: service.durationMinutes,
      category: service.category,
    });

    setError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;

    setModalOpen(false);
    setEditingService(null);
    setForm(emptyForm);
    setError("");
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Please enter a service name.");
      return;
    }

    if (form.price < 0.01) {
      setError("Price must be greater than zero.");
      return;
    }

    if (form.durationMinutes <= 0) {
      setError("Duration must be greater than zero.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const payload: VendorServiceRequest = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        durationMinutes: Number(form.durationMinutes),
        category: form.category,
      };

      if (editingService) {
        await updateVendorService(editingService.id, payload);
        setSuccess("Service updated successfully.");
      } else {
        await createVendorService(payload);
        setSuccess("Service added successfully.");
      }

      setModalOpen(false);
      setEditingService(null);
      setForm(emptyForm);

      await fetchServices();
    } catch (err) {
      console.error("Failed to save service:", err);
      setError("Unable to save service. Please check your details.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (service: VendorService) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${service.name}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(service.id);
      setError("");
      setSuccess("");

      await deleteVendorService(service.id);

      setSuccess("Service deleted successfully.");

      await fetchServices();
    } catch (err) {
      console.error("Failed to delete service:", err);
      setError("Unable to delete service. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl">

      {/* Page Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-green-950">
            Services
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage the services and pricing offered by your salon.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => void fetchServices()}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={openAddModal}
            className="flex items-center justify-center gap-2 rounded-xl bg-green-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
          >
            <Plus size={18} />
            Add Service
          </button>
        </div>
      </div>

      {/* Notifications */}
      {success && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <Sparkles size={18} />
          {success}
          <button
            onClick={() => setSuccess("")}
            className="ml-auto"
            aria-label="Dismiss success message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {error && !modalOpen && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
          <button
            onClick={() => setError("")}
            className="ml-auto"
            aria-label="Dismiss error message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

        <StatCard
          title="Total Services"
          value={services.length}
          icon={<Scissors size={22} />}
        />

        <StatCard
          title="Active Services"
          value={activeCount}
          icon={<Sparkles size={22} />}
        />

        <StatCard
          title="Inactive Services"
          value={services.length - activeCount}
          icon={<Clock size={22} />}
        />
      </div>

      {/* Search and Filters */}
      <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">

          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search services..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-emerald-500"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
          >
            <option value="ALL">All Categories</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Services */}
      {loading ? (
        <div className="rounded-2xl border border-gray-100 bg-white py-20 text-center">
          <RefreshCw
            size={30}
            className="mx-auto animate-spin text-emerald-600"
          />

          <p className="mt-4 text-sm text-gray-500">
            Loading services...
          </p>
        </div>
      ) : filteredServices.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white py-20 text-center">
          <Scissors
            size={42}
            className="mx-auto text-gray-300"
          />

          <h3 className="mt-4 font-semibold text-gray-800">
            {services.length === 0
              ? "No services added yet"
              : "No matching services"}
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            {services.length === 0
              ? "Start by adding your first salon service."
              : "Try changing your search or category filter."}
          </p>

          {services.length === 0 && (
            <button
              onClick={openAddModal}
              className="mt-5 rounded-xl bg-green-950 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
            >
              Add Your First Service
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredServices.map((service) => (
            <div
              key={service.id}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="mb-5 flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Scissors size={23} />
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    service.active
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {service.active ? "Active" : "Inactive"}
                </span>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  {service.category}
                </p>

                <h3 className="mt-2 text-lg font-bold text-green-950">
                  {service.name}
                </h3>

                <p className="mt-2 min-h-10 text-sm leading-relaxed text-gray-500">
                  {service.description || "No description provided."}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-5">

                <div>
                  <p className="text-xs text-gray-400">
                    Service Price
                  </p>

                  <p className="mt-1 flex items-center text-xl font-bold text-green-950">
                    <IndianRupee size={18} />
                    {service.price}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">
                    Duration
                  </p>

                  <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-gray-700">
                    <Clock size={15} />
                    {service.durationMinutes} min
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-5 flex gap-3">
                <button
                  onClick={() => openEditModal(service)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-200 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
                >
                  <Pencil size={15} />
                  Edit
                </button>

                <button
                  onClick={() => void handleDelete(service)}
                  disabled={deletingId === service.id}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  {deletingId === service.id ? (
                    <RefreshCw size={15} className="animate-spin" />
                  ) : (
                    <Trash2 size={15} />
                  )}

                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-xl">

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-green-950">
                  {editingService ? "Edit Service" : "Add New Service"}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Enter the details of your salon service.
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={submitting}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5 p-6">

              {error && (
                <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Service Name *
                </label>

                <input
                  type="text"
                  required
                  maxLength={100}
                  placeholder="e.g. Haircut"
                  value={form.name}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      name: event.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>

                <textarea
                  rows={3}
                  maxLength={500}
                  placeholder="Describe your service..."
                  value={form.description}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      description: event.target.value,
                    })
                  }
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Category *
                  </label>

                  <select
                    value={form.category}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        category: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Price (₹) *
                  </label>

                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    value={form.price || ""}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        price: Number(event.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Duration (Minutes) *
                </label>

                <input
                  type="number"
                  required
                  min="1"
                  step="1"
                  value={form.durationMinutes || ""}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      durationMinutes: Number(event.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 border-t border-gray-100 pt-5">

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={submitting}
                  className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-950 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:opacity-50"
                >
                  {submitting && (
                    <RefreshCw size={16} className="animate-spin" />
                  )}

                  {submitting
                    ? "Saving..."
                    : editingService
                      ? "Update Service"
                      : "Add Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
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