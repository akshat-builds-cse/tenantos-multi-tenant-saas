import { BrowserRouter, Routes, Route } from "react-router-dom";
import TenantLogin from "./pages/TenantLogin.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<TenantLogin />} />
        <Route path="/login" element={<TenantLogin />} />
      </Routes>
    </BrowserRouter>
  );
}
