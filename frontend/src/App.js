import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./styles/global.css";

import Navbar from "./components/Navbar";
import AdminLayout from "./components/AdminLayout";
import ProtectedRoute from "./components/ProtectedRoute";

import Landing from "./pages/Landing";
import Menu from "./pages/Menu";
import Reservation from "./pages/Reservation";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminLogin from "./pages/AdminLogin";
import RegisterAdmin from "./pages/RegisterAdmin";
import NotFound from "./pages/NotFound";

import Overview from "./pages/admin/Overview";
import ReservationsManager from "./pages/admin/ReservationsManager";
import MenuManager from "./pages/admin/MenuManager";
import TableManager from "./pages/admin/TableManager";
import StaffManager from "./pages/admin/StaffManager";
import Settings from "./pages/admin/Settings";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Customer Routes with Navbar */}
        <Route path="/" element={<><Navbar /><Landing /></>} />
        <Route path="/menu" element={<><Navbar /><Menu /></>} />
        <Route path="/login" element={<><Navbar /><Login /></>} />
        <Route path="/register" element={<><Navbar /><Register /></>} />
        <Route path="/book" element={
          <ProtectedRoute>
            <Navbar />
            <Reservation />
          </ProtectedRoute>
        } />
        
        {/* Hidden Admin Entry */}
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/register-admin" element={<RegisterAdmin />} />
        
        {/* Admin Dashboard Routes wrapped in AdminLayout */}
        <Route path="/admin" element={
          <ProtectedRoute adminOnly>
            <AdminLayout>
              <Overview />
            </AdminLayout>
          </ProtectedRoute>
        } />

        <Route path="/admin/reservations" element={
          <ProtectedRoute adminOnly>
            <AdminLayout>
              <ReservationsManager />
            </AdminLayout>
          </ProtectedRoute>
        } />

        <Route path="/admin/menu" element={
          <ProtectedRoute adminOnly>
            <AdminLayout>
              <MenuManager />
            </AdminLayout>
          </ProtectedRoute>
        } />

        <Route path="/admin/tables" element={
          <ProtectedRoute adminOnly>
            <AdminLayout>
              <TableManager />
            </AdminLayout>
          </ProtectedRoute>
        } />

        <Route path="/admin/staff" element={
          <ProtectedRoute adminOnly>
            <AdminLayout>
              <StaffManager />
            </AdminLayout>
          </ProtectedRoute>
        } />

        <Route path="/admin/settings" element={
          <ProtectedRoute adminOnly>
            <AdminLayout>
              <Settings />
            </AdminLayout>
          </ProtectedRoute>
        } />

        <Route path="*" element={<><Navbar /><NotFound /></>} />
      </Routes>
    </BrowserRouter>
  );
}

