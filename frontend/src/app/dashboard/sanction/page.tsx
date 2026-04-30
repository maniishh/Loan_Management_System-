'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { Button, Card, Badge, PageLoader } from '@/components/ui';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ShieldCheck, ShieldX } from 'lucide-react';

interface Application {
  _id: string;
  borrower: { name: string; email: string };
  fullName: string;
  pan: string;
  monthlySalary: number;
  employmentMode: string;
  loanAmount: number;
  tenure: number;
  simpleInterest: number;
  totalRepayment: number;
  createdAt: string;
}

export default function SanctionPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [pendingRejectId, setPendingRejectId] = useState<string | null>(null);

  const fetchData = () => {
    setLoading(true);
    api.get('/applications/applied')
      .then(res => setApplications(res.data.applications))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const handleApprove = async (id: string) => {
    setActionLoading(true);
    try {
      await api.patch(`/applications/${id}/sanction`, { action: 'approve' });
      toast.success('Loan sanctioned!');
      fetchData();
    } catch {
      toast.error('Failed to sanction loan');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectSubmit = async () => {
    if (!pendingRejectId || !rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }
    setActionLoading(true);
    try {
      await api.patch(`/applications/${pendingRejectId}/sanction`, {
        action: 'reject',
        rejectionReason,
      });
      toast.success('Loan rejected');
      setShowRejectModal(false);
      setRejectionReason('');
      setPendingRejectId(null);
      fetchData();
    } catch {
      toast.error('Failed to reject loan');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900">Sanction — Loan Review</h1>
        <p className="text-slate-500 text-sm mt-1">Review and approve or reject applied loans</p>
      </div>

      {applications.length === 0 ? (
        <Card className="py-20 text-center">
          <ShieldCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">No pending applications</p>
          <p className="text-slate-400 text-sm mt-1">All caught up!</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {applications.map(app => (
            <Card key={app._id} className="overflow-hidden">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-display font-bold text-slate-800 text-lg">{app.fullName}</h3>
                    <p className="text-sm text-slate-500">{app.borrower?.email}</p>
                  </div>
                  <Badge label="Applied" color="bg-blue-100 text-blue-800" />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                  <InfoItem label="PAN" value={app.pan} mono />
                  <InfoItem label="Employment" value={app.employmentMode} />
                  <InfoItem label="Monthly Salary" value={formatCurrency(app.monthlySalary)} />
                  <InfoItem label="Applied On" value={formatDate(app.createdAt)} />
                </div>

                <div className="bg-primary-50 border border-primary-100 rounded-xl p-4 grid grid-cols-3 gap-3 mb-5">
                  <InfoItem label="Loan Amount" value={formatCurrency(app.loanAmount)} highlight />
                  <InfoItem label="Tenure" value={`${app.tenure} days`} highlight />
                  <InfoItem label="Total Repayment" value={formatCurrency(app.totalRepayment)} highlight />
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="success"
                    onClick={() => handleApprove(app._id)}
                    loading={actionLoading}
                    className="flex-1"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Approve & Sanction
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => {
                      setPendingRejectId(app._id);
                      setShowRejectModal(true);
                    }}
                    className="flex-1"
                  >
                    <ShieldX className="w-4 h-4" />
                    Reject
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md p-6">
            <h3 className="font-display font-bold text-slate-800 text-xl mb-2">Reject Application</h3>
            <p className="text-slate-500 text-sm mb-4">Please provide a reason for rejection.</p>
            <textarea
              value={rejectionReason}
              onChange={e => setRejectionReason(e.target.value)}
              rows={4}
              placeholder="e.g. Insufficient income documentation..."
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-800 resize-none outline-none focus:ring-2 focus:ring-primary-500"
            />
            <div className="flex gap-3 mt-4">
              <Button
                variant="secondary"
                onClick={() => { setShowRejectModal(false); setRejectionReason(''); }}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleRejectSubmit}
                loading={actionLoading}
                className="flex-1"
              >
                Confirm Rejection
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

function InfoItem({ label, value, mono = false, highlight = false }: {
  label: string; value: string; mono?: boolean; highlight?: boolean;
}) {
  return (
    <div>
      <p className="text-xs text-slate-500 mb-0.5">{label}</p>
      <p className={`text-sm font-semibold ${highlight ? 'text-primary-700' : 'text-slate-800'} ${mono ? 'font-mono' : ''}`}>
        {value}
      </p>
    </div>
  );
}
