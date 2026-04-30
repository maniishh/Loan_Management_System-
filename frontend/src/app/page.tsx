'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useAuth } from '@/lib/auth';
import { Button, Input, Card } from '@/components/ui';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedInUser = await login(form.email, form.password);
      toast.success('Welcome back!');
      if (loggedInUser.role === 'borrower') {
        router.push('/borrower/status');
      } else {
        router.push('/dashboard');
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Invalid credentials';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-950 via-primary-900 to-slate-900 flex items-center justify-center p-4">
      {/* Background pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-700/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-accent-600/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative animate-fade-in-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-2xl shadow-xl mb-4">
            <span className="text-white text-2xl font-black">L</span>
          </div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">Welcome back</h1>
          <p className="text-slate-400 mt-2">Sign in to your LMS account</p>
        </div>

        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            <Input
              label="Email address"
              type="email"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="you@example.com"
              required
              autoComplete="email"
            />

            <Input
              label="Password"
              type="password"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              placeholder="••••••••"
              required
              autoComplete="current-password"
            />

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              Sign In
            </Button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            New borrower?{' '}
            <Link href="/register" className="text-primary-600 font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </Card>

        {/* Demo credentials */}
        <div className="mt-6 bg-white/5 border border-white/10 rounded-2xl p-4">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Demo Credentials</p>
          <div className="space-y-1.5">
            {[
              ['Admin', 'admin@lms.com', 'Admin@123'],
              ['Sales', 'sales@lms.com', 'Sales@123'],
              ['Sanction', 'sanction@lms.com', 'Sanction@123'],
              ['Disbursement', 'disbursement@lms.com', 'Disburse@123'],
              ['Collection', 'collection@lms.com', 'Collect@123'],
              ['Borrower', 'borrower@lms.com', 'Borrower@123'],
            ].map(([role, email, pass]) => (
              <button
                key={role}
                type="button"
                onClick={() => setForm({ email, password: pass })}
                className="w-full text-left text-xs px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
              >
                <span className="text-slate-300 font-medium">{role}</span>
                <span className="text-slate-500 mx-2">·</span>
                <span className="text-slate-400 font-mono">{email}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}