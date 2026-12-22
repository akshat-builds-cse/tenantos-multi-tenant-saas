import CheckoutPage from "./pages/CheckoutPage";
import ProtectedRoute from "./components/ProtectedRoute";
import ErrorBoundary from "./components/ErrorBoundary";
import NotFoundPage from "./pages/NotFoundPage";
import LandingPage from "./pages/LandingPage";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import SubscriptionOnboarding from "./pages/SubscriptionOnboarding.jsx";
import TenantLogin from "./pages/TenantLogin.jsx";
import ProjectsPage from "./pages/projects/ProjectsPage.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<TenantLogin />} />
        <Route path="/subscription" element={<SubscriptionOnboarding />} />
        <Route path="/projects" element={<ProtectedRoute><ProjectsPage /></ProtectedRoute>} />
              <Route path="*" element={<NotFoundPage />} />
              <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
      </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
