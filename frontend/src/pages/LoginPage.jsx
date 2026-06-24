import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import useAuth from '../hooks/useAuth.js';

export default function LoginPage() {
  const { login } = useAuth();
  const { register, handleSubmit } = useForm({ defaultValues: { email: '', password: '' } });
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResend, setShowResend] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);

  const onSubmit = async (payload) => {
    setError(null);
    setIsSubmitting(true);
    setShowResend(false);
    setPreviewUrl(null);

    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '/api';
      const apiUrl = backendUrl.endsWith('/api') ? backendUrl : `${backendUrl}/api`;
      const response = await axios.post(`${apiUrl}/auth/login`, payload);
      login(response.data);
    } catch (err) {
      console.error('Login error:', err);
      const status = err.response?.status;
      const data = err.response?.data || {};
      const message = data.message || err.message || 'Login failed';
      setError(message);

      // If email not verified, show resend option
      if (status === 403 && data.email_verified === false) {
        setShowResend(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async (e) => {
    e.preventDefault();
    setError(null);
    setPreviewUrl(null);
    try {
      const email = document.querySelector('input[name="email"]').value;
      if (!email) {
        setError('Enter your email to resend verification');
        return;
      }
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '/api';
      const apiUrl = backendUrl.endsWith('/api') ? backendUrl : `${backendUrl}/api`;
      const res = await axios.post(`${apiUrl}/auth/resend-verification`, { email });
      setPreviewUrl(res.data.previewUrl || null);
      setError('Verification email resent. Check your inbox (or preview URL).');
    } catch (err) {
      console.error('Resend error:', err);
      setError(err.response?.data?.message || err.message || 'Failed to resend verification');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/20 via-white to-secondary/20">
      <div className="card w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-slate-900">Sign in to your account</h1>
          <p className="text-sm text-slate-500">Enter your credentials to continue</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              {...register('email', { required: true })}
              name="email"
              className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              {...register('password', { required: true })}
              name="password"
              className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="rounded-lg bg-danger/10 p-3 text-sm text-danger">{error}</p>}

          <div>
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3">
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </button>
          </div>
        </form>

        {showResend && (
          <div className="space-y-2">
            <p className="text-sm text-slate-600">Your email is not verified. Resend verification:</p>
            <div className="flex items-center gap-2">
              <button onClick={handleResend} className="btn-ghost px-4 py-2">
                Resend verification
              </button>
              {previewUrl && (
                <a href={previewUrl} target="_blank" rel="noreferrer" className="text-sm text-primary underline">
                  Open preview
                </a>
              )}
            </div>
          </div>
        )}

        <p className="text-center text-sm text-slate-500">
          Don't have an account?{' '}
          <Link to="/register" className="font-medium text-primary hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
