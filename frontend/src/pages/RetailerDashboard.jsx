// RetailerDashboard is now replaced by AdminPanel at /admin
// This file redirects to the admin panel
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RetailerDashboard() {
  const { isAdmin, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAdmin) navigate('/admin', { replace: true });
    else if (!isLoggedIn) navigate('/retailer-login', { replace: true });
    else navigate('/customer-dashboard', { replace: true });
  }, [isAdmin, isLoggedIn]);

  return (
    <div className="min-h-screen bg-luxury flex items-center justify-center">
      <div className="text-gold text-sm tracking-widest">Redirecting...</div>
    </div>
  );
}
