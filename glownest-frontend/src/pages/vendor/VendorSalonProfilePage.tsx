import {
  useEffect,
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";

import {
  Store,
  MapPin,
  Phone,
  Clock,
  Save,
  Loader2,
  Building2,
  RefreshCw,
  ImagePlus,
  Trash2,
  Upload,
} from "lucide-react";

import {
  createSalon,
  getMySalon,
  updateMySalon,
  uploadSalonImage,
  deleteSalonImage,
} from "../../services/vendorSalonService";

import type { SalonRequest } from "../../types/salon";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api/v1";

const initialForm: SalonRequest = {
  name: "",
  description: "",
  address: "",
  city: "",
  phone: "",
  category: "",
  openingTime: "09:00",
  closingTime: "21:00",
};

function getImageUrl(imageUrl: string | null | undefined) {
  if (!imageUrl) return "";

  return new URL(imageUrl, API_BASE_URL).toString();
}

function getErrorMessage(error: unknown): string {
  const axiosError = error as {
    response?: {
      data?: {
        message?: string;
        error?: string;
      };
    };
  };

  return (
    axiosError.response?.data?.message ||
    axiosError.response?.data?.error ||
    "Something went wrong. Please try again."
  );
}

export default function VendorSalonProfilePage() {
  const [formData, setFormData] =
    useState<SalonRequest>(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isExistingSalon, setIsExistingSalon] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [removeImage, setRemoveImage] = useState(false);

  useEffect(() => {
    fetchSalon();
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const fetchSalon = async () => {
    try {
      setLoading(true);
      setError("");

      const salon = await getMySalon();

      setFormData({
        name: salon.name ?? "",
        description: salon.description ?? "",
        address: salon.address ?? "",
        city: salon.city ?? "",
        phone: salon.phone ?? "",
        category: salon.category ?? "",
        openingTime: salon.openingTime?.slice(0, 5) ?? "09:00",
        closingTime: salon.closingTime?.slice(0, 5) ?? "21:00",
      });

      setImageUrl(salon.imageUrl ?? null);
      setSelectedImage(null);
      setPreviewUrl("");
      setRemoveImage(false);

      setIsExistingSalon(true);
    } catch (err) {
      const status = (
        err as { response?: { status?: number } }
      ).response?.status;

      if (status === 404) {
        setFormData(initialForm);
        setImageUrl(null);
        setIsExistingSalon(false);
      } else {
        setError(getErrorMessage(err));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleImageChange = (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WebP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setSuccess("");

    setSelectedImage(file);
    setRemoveImage(false);

    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setPreviewUrl("");
    setRemoveImage(true);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (formData.openingTime >= formData.closingTime) {
      setError("Closing time must be later than opening time.");
      return;
    }

    if (!/^[0-9]{10}$/.test(formData.phone.trim())) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    const requestData: SalonRequest = {
      ...formData,
      name: formData.name.trim(),
      description: formData.description.trim(),
      address: formData.address.trim(),
      city: formData.city.trim(),
      phone: formData.phone.trim(),
      category: formData.category.trim(),
      openingTime: `${formData.openingTime}:00`,
      closingTime: `${formData.closingTime}:00`,
    };

    try {
      setSaving(true);

      if (isExistingSalon) {
        await updateMySalon(requestData);
      } else {
        await createSalon(requestData);
        setIsExistingSalon(true);
      }

      if (selectedImage) {
        await uploadSalonImage(selectedImage);
      } else if (removeImage && imageUrl) {
        await deleteSalonImage();
      }

      await fetchSalon();

      setSuccess(
        selectedImage || removeImage
          ? "Salon profile and image saved successfully!"
          : isExistingSalon
            ? "Salon profile updated successfully!"
            : "Salon profile created successfully!"
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-emerald-700" size={35} />
      </div>
    );
  }

  const displayedImage = previewUrl
    ? previewUrl
    : !removeImage && imageUrl
      ? getImageUrl(imageUrl)
      : "";

  return (
    <div className="mx-auto max-w-5xl space-y-8">

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-green-950">
            Salon Profile
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage your salon information and business details.
          </p>
        </div>

        <div
          className={`w-fit rounded-full px-4 py-2 text-sm font-medium ${
            isExistingSalon
              ? "bg-emerald-100 text-emerald-800"
              : "bg-amber-100 text-amber-800"
          }`}
        >
          {isExistingSalon ? "Profile Created" : "Profile Not Created"}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          {success}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8"
      >

        {/* Salon Image */}

        <section>
          <div className="mb-5 flex items-center gap-3 border-b border-gray-100 pb-4">
            <div className="rounded-lg bg-emerald-100 p-2">
              <ImagePlus className="text-emerald-700" size={21} />
            </div>

            <div>
              <h2 className="font-semibold text-green-950">
                Salon Image
              </h2>

              <p className="text-xs text-gray-500">
                Upload a photo that represents your salon.
              </p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">

            <div className="flex min-h-56 items-center justify-center overflow-hidden rounded-xl border border-dashed border-gray-300 bg-gray-50">
              {displayedImage ? (
                <img
                  src={displayedImage}
                  alt="Salon preview"
                  className="h-56 w-full object-cover"
                />
              ) : (
                <div className="text-center">
                  <ImagePlus
                    className="mx-auto text-gray-400"
                    size={45}
                  />

                  <p className="mt-3 text-sm text-gray-500">
                    No salon image selected
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col justify-center">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Choose Salon Image
              </label>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="w-full rounded-lg border border-gray-300 p-3 text-sm"
              />

              <p className="mt-2 text-xs text-gray-500">
                Supported formats: JPG, PNG and WebP.
                Maximum size: 5 MB.
              </p>

              {selectedImage && (
                <p className="mt-2 text-sm text-emerald-700">
                  Selected: {selectedImage.name}
                </p>
              )}

              {(imageUrl || selectedImage) && (
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="mt-4 flex w-fit items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                >
                  <Trash2 size={16} />
                  Remove Image
                </button>
              )}
            </div>

          </div>
        </section>

        {/* Basic Information */}

        <section>
          <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
            <div className="rounded-lg bg-emerald-100 p-2">
              <Store className="text-emerald-700" size={21} />
            </div>

            <div>
              <h2 className="font-semibold text-green-950">
                Basic Information
              </h2>

              <p className="text-xs text-gray-500">
                Tell customers about your salon.
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Salon Name *
              </label>

              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter salon name"
                required
                maxLength={100}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Category *
              </label>

              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              >
                <option value="">Select category</option>
                <option value="Unisex Salon">Unisex Salon</option>
                <option value="Men's Salon">Men's Salon</option>
                <option value="Women's Salon">Women's Salon</option>
                <option value="Spa">Spa</option>
                <option value="Beauty Salon">Beauty Salon</option>
                <option value="Barbershop">Barbershop</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Description
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                maxLength={1000}
                placeholder="Describe your salon and the experience you offer..."
                className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />

              <p className="mt-1 text-right text-xs text-gray-400">
                {formData.description.length}/1000
              </p>
            </div>

          </div>
        </section>

        {/* Contact Information */}

        <section>
          <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
            <div className="rounded-lg bg-emerald-100 p-2">
              <MapPin className="text-emerald-700" size={21} />
            </div>

            <div>
              <h2 className="font-semibold text-green-950">
                Contact Information
              </h2>

              <p className="text-xs text-gray-500">
                Where customers can find and contact you.
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Salon Address *
              </label>

              <input
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Street, area, landmark"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                City *
              </label>

              <input
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="Enter city"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Phone Number *
              </label>

              <div className="relative">
                <Phone
                  size={18}
                  className="absolute left-3 top-3.5 text-gray-400"
                />

                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="10-digit phone number"
                  required
                  maxLength={10}
                  className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>

          </div>
        </section>

        {/* Business Hours */}

        <section>
          <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
            <div className="rounded-lg bg-emerald-100 p-2">
              <Clock className="text-emerald-700" size={21} />
            </div>

            <div>
              <h2 className="font-semibold text-green-950">
                Business Hours
              </h2>

              <p className="text-xs text-gray-500">
                Set your salon's operating hours.
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Opening Time *
              </label>

              <input
                type="time"
                name="openingTime"
                value={formData.openingTime}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Closing Time *
              </label>

              <input
                type="time"
                name="closingTime"
                value={formData.closingTime}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

          </div>
        </section>

        {/* Submit */}

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-6 sm:flex-row">

          <button
            type="button"
            onClick={fetchSalon}
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-lg bg-green-950 px-7 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                {isExistingSalon ? (
                  <Save size={18} />
                ) : (
                  <Building2 size={18} />
                )}

                {isExistingSalon
                  ? "Update Profile"
                  : "Create Salon Profile"}
              </>
            )}
          </button>

        </div>
      </form>
    </div>
  );
}