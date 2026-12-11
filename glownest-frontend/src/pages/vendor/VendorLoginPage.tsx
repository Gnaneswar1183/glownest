import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { login as loginService } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";
import AuthBackdrop from "../../components/common/AuthBackdrop";

export default function VendorLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const successMessage = (
    location.state as { message?: string } | null
  )?.message;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await loginService({
        email: email.trim(),
        password,
      });

      if (!response.token) {
        setError("Login failed. Authentication token was not received.");
        return;
      }

      login(
  response.token,
  "VENDOR",
  email.trim().split("@")[0]
);
      navigate("/vendor/dashboard", { replace: true });
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthBackdrop variant="vendor">
      <div className="w-full max-w-md rounded-2xl border border-white/60 bg-white/95 p-8 shadow-[0_30px_80px_-30px_rgba(6,32,25,.85)] backdrop-blur-sm">
        <Link to="/" className="text-2xl font-bold text-green-950">
          Glownest<span className="text-emerald-600">.</span>
        </Link>

        <h1 className="mt-8 text-2xl font-bold text-green-950">
          Vendor Login
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Sign in to manage your salon and bookings.
        </p>

        {successMessage && (
          <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
            {successMessage}
          </div>
        )}

        {error && (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-green-950 py-3 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Don't have a vendor account?{" "}
          <Link
            to="/vendor/register"
            className="font-semibold text-emerald-700 hover:underline"
          >
            Register your salon
          </Link>
        </p>

        <div className="mt-5 text-center">
          <Link
            to="/"
            className="text-sm text-gray-500 hover:text-emerald-700"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </AuthBackdrop>
  );
}