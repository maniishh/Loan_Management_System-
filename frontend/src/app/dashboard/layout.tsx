'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import Navbar from '@/components/Navbar';
import { PageLoader } from '@/components/ui';
import { Users, ShieldCheck, Banknote, CreditCard, LayoutDashboard } from 'lucide-react';

const NAV_ITEMS = [
  {
    href: '/dashboard/sales',
    label: 'Sales',
    icon: Users,
    roles: ['sales', 'admin'],
    color: 'text-orange-600',
    bg: 'bg-orange-50',
  },
  {
    href: '/dashboard/sanction',
    label: 'Sanction',
    icon: ShieldCheck,
    roles: ['sanction', 'admin'],
    color: 'text-indigo-600',
    bg: 'bg-indigo-50',
  },
  {
    href: '/dashboard/disbursement',
    label: 'Disbursement',
    icon: Banknote,
    roles: ['disbursement', 'admin'],
    color: 'text-green-600',
    bg: 'bg-green-50',
  },
  {
    href: '/dashboard/collection',
    label: 'Collection',
    icon: CreditCard,
    roles: ['collection', 'admin'],
    color: 'text-rose-600',
    bg: 'bg-rose-50',
  },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (user.role === 'borrower') {
      router.replace('/borrower/status');
    }
  }, [user, loading, router]);

  if (loading) return <PageLoader />;
  if (!user || user.role === 'borrower') return null;

  const visibleItems = NAV_ITEMS.filter(item => item.roles.includes(user.role));

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="flex max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 gap-8">
        {/* Sidebar */}
        <aside className="w-56 flex-shrink-0">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-3 sticky top-24">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider px-3 mb-3">
              Modules
            </p>
            <nav className="space-y-1">
              {pathname === '/dashboard' && (
                <Link
                  href="/dashboard"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-primary-50 text-primary-700 font-semibold text-sm"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Overview
                </Link>
              )}
              {visibleItems.map(item => {
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150
                      ${active
                        ? `${item.bg} ${item.color}`
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
