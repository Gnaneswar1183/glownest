import { BrowserRouter, Routes, Route } from "react-router-dom";

// Layouts
import CustomerLayout from "./layouts/CustomerLayout";
import VendorLayout from "./layouts/VendorLayout";

// Common
import ProtectedRoute from "./components/common/ProtectedRoute";
import NotFoundPage from "./pages/NotFoundPage";

// Customer Pages
import HomePage from "./pages/customer/HomePage";
import SalonsPage from "./pages/customer/SalonsPage";
import SalonDetailsPage from "./pages/customer/SalonDetailsPage";
import CustomerRegisterPage from "./pages/customer/CustomerRegisterPage";
import CustomerLoginPage from "./pages/customer/CustomerLoginPage";
import BookingPage from "./pages/customer/BookingPage";
import MyBookingsPage from "./pages/customer/MyBookingsPage";

// Vendor Pages
import VendorLoginPage from "./pages/vendor/VendorLoginPage";
import VendorRegisterPage from "./pages/vendor/VendorRegisterPage";
import VendorDashboardPage from "./pages/vendor/VendorDashboardPage";
import VendorBookingsPage from "./pages/vendor/VendorBookingsPage";
import VendorServicesPage from "./pages/vendor/VendorServicesPage";
import VendorSalonProfilePage from "./pages/vendor/VendorSalonProfilePage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Customer Routes */}
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/salons" element={<SalonsPage />} />
          <Route path="/salons/:id" element={<SalonDetailsPage />} />

          <Route
            path="/customer/register"
            element={<CustomerRegisterPage />}
          />

          <Route
            path="/customer/login"
            element={<CustomerLoginPage />}
          />
        </Route>

        {/* Protected Customer Routes */}
        <Route element={<ProtectedRoute allowedRole="CUSTOMER" />}>
          <Route element={<CustomerLayout />}>
            <Route
              path="/customer/bookings/new"
              element={<BookingPage />}
            />

            <Route
              path="/customer/bookings"
              element={<MyBookingsPage />}
            />
          </Route>
        </Route>

        {/* Public Vendor Authentication Routes */}
        <Route
          path="/vendor/login"
          element={<VendorLoginPage />}
        />

        <Route
          path="/vendor/register"
          element={<VendorRegisterPage />}
        />

        {/* Protected Vendor Routes */}
        <Route element={<ProtectedRoute allowedRole="VENDOR" />}>
          <Route path="/vendor" element={<VendorLayout />}>
            <Route
              path="dashboard"
              element={<VendorDashboardPage />}
            />

            <Route
              path="bookings"
              element={<VendorBookingsPage />}
            />

            <Route
              path="services"
              element={<VendorServicesPage />}
            />

            <Route
              path="salon-profile"
              element={<VendorSalonProfilePage />}
            />
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;