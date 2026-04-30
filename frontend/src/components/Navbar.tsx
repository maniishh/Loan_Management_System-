'use client';

import { useRouter } from 'next/navigation';
import { LogOut, User } from 'lucide-react';
import { useAuth } from '@/lib/auth';

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  const roleColors: Record<string, string> = {
    borrower: 'bg-blue-100 text-blue-700',
    admin: 'bg-purple-100 text-purple-700',
    sales: 'bg-orange-100 text-orange-700',
    sanction: 'bg-indigo-100 text-indigo-700',
    disbursement: 'bg-green-100 text-green-700',
    collection: 'bg-rose-100 text-rose-700',
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-xs font-black">LMS</span>
          </div>
          <span className="font-display font-bold text-slate-900 tracking-tight text-lg hidden sm:block">
            Loan Management System
          </span>
        </div>

        {user && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-primary-700" />
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-slate-800 leading-none">{user.name}</p>
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${
                    roleColors[user.role] || 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {user.role}
                </span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-danger-600 hover:bg-red-50 rounded-lg transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
