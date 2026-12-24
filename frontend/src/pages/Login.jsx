import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { Lock, Mail, User, AlertCircle } from 'lucide-react';

const MIN_PASSWORD_LENGTH = 12;
const MAX_PASSWORD_BYTES = 72;

function getUtf8ByteLength(str) {
  return new TextEncoder().encode(str).length;
}

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, loading, allowSignup, sessionMessage, clearSessionMessage, login, signup } = useAuth();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from?.pathname || '/app';

  useEffect(() => {
    if (!allowSignup && mode === 'signup') {
      setMode('login');
    }
  }, [allowSignup, mode]);

  if (!loading && isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    clearSessionMessage();

    if (!email.trim()) {
      setError('Email is required.');
      return;
    }

    if (mode === 'signup') {
      if (password.length < MIN_PASSWORD_LENGTH) {
        setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
        return;
      }
      if (getUtf8ByteLength(password) > MAX_PASSWORD_BYTES) {
        setError(`Password must not exceed ${MAX_PASSWORD_BYTES} bytes.`);
        return;
      }
    } else if (!password) {
      setError('Password is required.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signup' && allowSignup) {
        await signup({ name: name.trim(), email: email.trim(), password });
      } else {
        await login(email.trim(), password);
      }
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err?.response?.data?.error || 'Unable to sign in. Please try again.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-[#f8f9fa]">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-saas-lg p-8">
        <div className="text-center mb-6">
          <div className="w-11 h-11 bg-primary rounded-xl flex items-center justify-center text-white font-black text-xl mx-auto mb-3 shadow-sm">
            P
          </div>
          <h1 className="text-2xl font-extrabold text-[#151e2e] tracking-tight">
            {mode === 'signup' && allowSignup ? 'Create your account' : 'Sign in to PreciseHire'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {mode === 'signup' && allowSignup
              ? 'Set up your recruiter workspace'
              : 'Access your hiring pipelines and candidate shortlists'}
          </p>
        </div>

        {allowSignup && (
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-colors ${
                mode === 'login'
                  ? 'bg-white text-[#151e2e] shadow-sm'
                  : 'text-slate-500 hover:text-[#151e2e]'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-colors ${
                mode === 'signup'
                  ? 'bg-white text-[#151e2e] shadow-sm'
                  : 'text-slate-500 hover:text-[#151e2e]'
              }`}
            >
              Sign up
            </button>
          </div>
        )}

        {(sessionMessage || error) && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error || sessionMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && allowSignup && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-bold text-slate-700 mb-1.5">
                Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-bold text-slate-700 mb-1.5">
              Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-bold text-slate-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="auth-password"
                type="password"
                required
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
            {mode === 'signup' && allowSignup && (
              <p className="mt-1.5 text-[11px] text-slate-500">
                Use 12 to 72 characters.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-primary text-white text-sm font-bold hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting
              ? (mode === 'signup' && allowSignup ? 'Creating account...' : 'Signing in...')
              : (mode === 'signup' && allowSignup ? 'Create account' : 'Sign in')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
