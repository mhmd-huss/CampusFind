import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./layouts/AppLayout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Reports from "./pages/Reports";
import ReportItem from "./pages/ReportItem";
import Matches from "./pages/Matches";
import MyClaims from "./pages/MyClaims";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Settings from "./pages/Settings";
import AdminDashboard from "./pages/AdminDashboard";
import ManageReports from "./pages/ManageReports";
import ManageClaims from "./pages/ManageClaims";
import ManageUsers from "./pages/ManageUsers";

export default function App() {
  return (
    <Routes>
      {/* Pages with sidebar */}
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="reports" element={<Reports />} />
        <Route path="report" element={<ReportItem />} />
        <Route path="matches" element={<Matches />} />
        <Route path="claims" element={<MyClaims />} />
        <Route path="admin" element={<AdminDashboard />} />
        <Route path="admin/reports" element={<ManageReports />} />
        <Route path="admin/claims" element={<ManageClaims />} />
        <Route path="admin/users" element={<ManageUsers />} />

        <Route path="settings" element={<Settings />} />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>

      {/* Pages without sidebar */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  );
}
