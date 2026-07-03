import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";

import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import AvanceTerreno from "../pages/AvanceTerreno";
import PlanSemanal from "../pages/PlanSemanal";
import Lookahead from "../pages/Lookahead";
import Restricciones from "../pages/Restricciones";
import Rendimiento from "../pages/Rendimiento";
import Tratos from "../pages/Tratos";
import Clima from "../pages/Clima";
import Reportes from "../pages/Reportes";

function RequireAuth() {
  const token = localStorage.getItem("planovax_token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

function RedirectIfAuth() {
  const token = localStorage.getItem("planovax_token");

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Login />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<RedirectIfAuth />} />

      <Route element={<RequireAuth />}>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="avance-terreno" element={<AvanceTerreno />} />
          <Route path="plan-semanal" element={<PlanSemanal />} />
          <Route path="lookahead" element={<Lookahead />} />
          <Route path="restricciones" element={<Restricciones />} />
          <Route path="rendimiento" element={<Rendimiento />} />
          <Route path="tratos" element={<Tratos />} />
          <Route path="clima" element={<Clima />} />
          <Route path="reportes" element={<Reportes />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}