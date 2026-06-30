import { Routes, Route, Navigate } from "react-router-dom";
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

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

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

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}