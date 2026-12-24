import React, { Suspense, lazy, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import { CheckCircle, AlertCircle, X } from 'lucide-react';

const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Account = lazy(() => import('./pages/Account'));
const Jobs = lazy(() => import('./pages/Jobs'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const AdminApp = lazy(() => import('./pages/AdminApp'));
const Screening = lazy(() => import('./pages/Screening'));
const Shortlist = lazy(() => import('./pages/Shortlist'));
const Pipeline = lazy(() => import('./pages/Pipeline'));

function App() {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-[#f8f9fa] flex flex-col font-sans relative overflow-x-hidden selection:bg-primary/10">
          <div className="relative z-10 flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-1">
              <Suspense fallback={<div className="flex min-h-[50vh] items-center justify-center text-text-secondary">Loading page…</div>}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />
                  <Route path="/jobs" element={<ProtectedRoute><Jobs /></ProtectedRoute>} />
                  <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                  <Route path="/app" element={<ProtectedRoute><AdminApp showToast={showToast} /></ProtectedRoute>} />
                  <Route path="/screening" element={<ProtectedRoute><Screening showToast={showToast} /></ProtectedRoute>} />
                  <Route path="/shortlist" element={<ProtectedRoute><Shortlist showToast={showToast} /></ProtectedRoute>} />
                  <Route path="/pipeline" element={<ProtectedRoute><Pipeline showToast={showToast} /></ProtectedRoute>} />
                </Routes>
              </Suspense>
            </main>

            {toast && (
              <div className={`fixed bottom-8 right-8 z-[200] flex items-center gap-3 p-4 rounded-xl shadow-saas-lg border animate-in slide-in-from-bottom duration-300 ${toast.type === 'success' ? 'bg-white border-green-100 text-success' : 'bg-white border-red-100 text-red-600'}`}>
                {toast.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                <p className="font-bold text-xs pr-4 tracking-tight">{toast.message}</p>
                <button onClick={() => setToast(null)} className="text-text-secondary hover:text-text-primary transition-colors">
                  <X size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
