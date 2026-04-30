'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card, Badge, PageLoader } from '@/components/ui';
import { STATUS_LABELS, formatDate } from '@/lib/utils';
import { Users, TrendingUp, UserCheck, UserX } from 'lucide-react';

interface Lead {
  borrower: { _id: string; name: string; email: string; createdAt: string };
  application: { status: string; createdAt: string } | null;
  stage: string;
}

export default function SalesPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/applications/leads')
      .then(res => setLeads(res.data.leads))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  const stats = {
    total: leads.length,
    applied: leads.filter(l => l.stage !== 'no_application' && l.stage !== 'incomplete').length,
    noApp: leads.filter(l => l.stage === 'no_application').length,
    incomplete: leads.filter(l => l.stage === 'incomplete').length,
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900">Sales — Lead Tracking</h1>
        <p className="text-slate-500 text-sm mt-1">All registered borrowers and their application status</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard icon={<Users className="w-5 h-5 text-slate-600" />} label="Total Leads" value={stats.total} color="bg-slate-100" />
        <StatCard icon={<TrendingUp className="w-5 h-5 text-blue-600" />} label="Applied" value={stats.applied} color="bg-blue-50" />
        <StatCard icon={<UserX className="w-5 h-5 text-yellow-600" />} label="No Application" value={stats.noApp} color="bg-yellow-50" />
        <StatCard icon={<UserCheck className="w-5 h-5 text-orange-600" />} label="Incomplete" value={stats.incomplete} color="bg-orange-50" />
      </div>

      {/* Table */}
      <Card>
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-display font-bold text-slate-800">All Borrowers</h2>
          <span className="text-sm text-slate-500">{leads.length} total</span>
        </div>
        {leads.length === 0 ? (
          <div className="text-center py-16 text-slate-400">No borrowers registered yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider px-6 py-3">Name</th>
                  <th className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider px-6 py-3">Email</th>
                  <th className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider px-6 py-3">Registered</th>
                  <th className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {leads.map((lead, i) => {
                  const statusInfo = STATUS_LABELS[lead.stage] || { label: 'No Application', color: 'bg-slate-100 text-slate-600' };
                  return (
                    <tr key={i} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                        {lead.borrower.name}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">{lead.borrower.email}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {formatDate(lead.borrower.createdAt)}
                      </td>
                      <td className="px-6 py-4">
                        <Badge label={statusInfo.label} color={statusInfo.color} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <Card className="p-5">
      <div className={`inline-flex p-2 rounded-lg ${color} mb-3`}>{icon}</div>
      <p className="text-2xl font-display font-bold text-slate-800">{value}</p>
      <p className="text-xs text-slate-500 font-medium mt-0.5">{label}</p>
    </Card>
  );
}
