import { BrowserRouter, Routes, Route } from "react-router-dom";
import SubscriptionOnboarding from "./pages/SubscriptionOnboarding.jsx";
import TenantLogin from "./pages/TenantLogin.jsx";
import ProjectsPage from "./pages/projects/ProjectsPage.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ProjectsPage />} />
        <Route path="/login" element={<TenantLogin />} />
        <Route path="/subscription" element={<SubscriptionOnboarding />} />
        <Route path="/projects" element={<ProjectsPage />} />
      </Routes>
    </BrowserRouter>
  );
}
