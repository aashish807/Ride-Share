import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import useAuth from '../hooks/useAuth.js';

const roles = [
  { label: 'Customer', value: 'customer' },
  { label: 'Rider', value: 'rider' },
];

export default function RegisterPage() {
  const { login } = useAuth();
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, watch, handleSubmit } = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      phone: '',
      role: 'customer',
      vehicle_model: '',
      vehicle_plate: '',
    },
  });

  const role = watch('role');

  const onSubmit = async (payload) => {
    setError(null);
    setIsSubmitting(true);
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '/api';
      // Ensure /api is included in the URL
      const apiUrl = backendUrl.endsWith('/api') ? backendUrl : `${backendUrl}/api`;
      const response = await axios.post(
        `${apiUrl}/auth/register`,
        payload,
      );
      login(response.data);
    } catch (err) {
      console.error('Registration error:', err);
      const errorMessage = err.response?.data?.message 
        || err.response?.data?.errors?.[0]?.msg
        || err.message
        || 'Failed to register';
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/20 via-white to-secondary/20">
      <div className="card w-full max-w-2xl space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-slate-900">Create an account</h1>
          <p className="text-sm text-slate-500">Join Rideshare Dehradun as a customer or rider</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-slate-700">Full name</label>
            <input
              type="text"
              {...register('name', { required: true })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="John Doe"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              {...register('email', { required: true })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              {...register('password', { required: true, minLength: 6 })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="••••••••"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Phone</label>
            <input
              type="tel"
              {...register('phone')}
              className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="+91 98765 43210"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Role</label>
            <select
              {...register('role', { required: true })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {roles.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          {role === 'rider' && (
            <>
              <div>
                <label className="text-sm font-medium text-slate-700">Vehicle model</label>
                <input
                  type="text"
                  {...register('vehicle_model', { required: role === 'rider' })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="Honda Activa"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">Vehicle plate</label>
                <input
                  type="text"
                  {...register('vehicle_plate', { required: role === 'rider' })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="KA01 AB 1234"
                />
              </div>
            </>
          )}
          <div className="md:col-span-2">
            {error && <p className="rounded-lg bg-danger/10 p-3 text-sm text-danger">{error}</p>}
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3">
              {isSubmitting ? 'Creating account...' : 'Create account'}
            </button>
          </div>
        </form>
        <p className="text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

