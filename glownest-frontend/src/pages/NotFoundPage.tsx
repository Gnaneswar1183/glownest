import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center">
      <h1 className="text-7xl font-bold text-green-950">404</h1>

      <p className="mt-4 text-gray-500">Page not found.</p>

      <Link to="/" className="mt-6 text-emerald-700 hover:underline">
        Return Home
      </Link>
    </div>
  );
}