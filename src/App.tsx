import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import SetPassword from './pages/SetPassword';

import SALayout from './pages/super-admin/SALayout';
import SADashboard from './pages/super-admin/Dashboard';
import Stores from './pages/super-admin/Stores';
import Highlights from './pages/super-admin/Highlights';
import Banners from './pages/super-admin/Banners';
import Categories from './pages/super-admin/Categories';
import PromoCodes from './pages/super-admin/PromoCodes';

import SOLayout from './pages/store-owner/SOLayout';
import SODashboard from './pages/store-owner/Dashboard';
import Products from './pages/store-owner/Products';
import Orders from './pages/store-owner/Orders';
import Reviews from './pages/store-owner/Reviews';
import Chat from './pages/store-owner/Chat';
import Settings from './pages/store-owner/Settings';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/set-password" element={<SetPassword />} />

        <Route path="/super-admin" element={<ProtectedRoute role="super_admin"><SALayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/super-admin/dashboard" replace />} />
          <Route path="dashboard" element={<SADashboard />} />
          <Route path="stores" element={<Stores />} />
          <Route path="highlights" element={<Highlights />} />
          <Route path="banners" element={<Banners />} />
          <Route path="categories" element={<Categories />} />
          <Route path="promo-codes" element={<PromoCodes />} />
        </Route>

        <Route path="/store" element={<ProtectedRoute role="store_owner"><SOLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/store/dashboard" replace />} />
          <Route path="dashboard" element={<SODashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="orders" element={<Orders />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="chat" element={<Chat />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  );
}
