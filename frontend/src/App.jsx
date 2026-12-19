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
        <Route path="/projects" element={<ProjectsPage />} />
              <Route path="*" element={<NotFoundPage />} />
      </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
