'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { Card, Badge, PageLoader } from '@/components/ui';
import { formatCurrency, formatDate, STATUS_LABELS } from '@/lib/utils';
import {
  CheckCircle, Clock, XCircle, Banknote, FileText,
  ArrowRight, Plus, History, ChevronDown, ChevronUp,
} from 'lucide-react';

interface Payment { utrNumber: string; amount: number; date: string; }
interface Application {
  _id: string;
  status: string;
  fullName: string;
  loanAmount: number;
  tenure: number;
  simpleInterest: number;
  totalRepayment: number;
  totalPaid: number;
  rejectionReason?: string;
  sanctionedAt?: string;
  disbursedAt?: string;
  payments: Payment[];
  createdAt: string;
}

const STATUS_ICONS: Record<string, React.ReactNode> = {
  incomplete: <Clock className="w-5 h-5 text-yellow-500" />,
  applied: <Clock className="w-5 h-5 text-blue-500" />,
  sanctioned: <CheckCircle className="w-5 h-5 text-purple-500" />,
  rejected: <XCircle className="w-5 h-5 text-red-500" />,
  disbursed: <Banknote className="w-5 h-5 text-green-500" />,
  closed: <CheckCircle className="w-5 h-5 text-gray-400" />,
};

const STATUS_MESSAGE: Record<string, string> = {
  incomplete: 'Your application is incomplete. Please continue to finish it.',
  applied: "We've received your application and our team is reviewing it.",
  sanctioned: 'Your loan has been approved and will be disbursed shortly.',
  disbursed: 'Funds have been released. Make repayments on time.',
  closed: 'Loan fully repaid. You can now apply for a new loan!',
  rejected: 'Your application was not approved this time.',
};

export default function StatusPage() {
  const router = useRouter();
  const [applications, setApplications] = useState<Application[]>([]);
  const [canApplyNew, setCanApplyNew] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    api.get('/applications/my-all')
      .then(res => {
        setApplications(res.data.applications || []);
        setCanApplyNew(res.data.canApplyNew || false);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  // No applications at all
  if (applications.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-primary-100 rounded-2xl mb-6">
          <FileText className="w-10 h-10 text-primary-600" />
        </div>
        <h1 className="text-3xl font-display font-bold text-slate-900 mb-3">No Application Yet</h1>
        <p className="text-slate-500 mb-8">Ready to get started? Apply for a loan in just a few steps.</p>
        <Link
          href="/borrower/details"
          className="inline-flex items-center gap-2 bg-primary-600 text-white font-semibold px-8 py-3 rounded-xl hover:bg-primary-700 transition-colors shadow-md"
        >
          Start Application <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const current = applications[0]; // latest is always first (sorted by createdAt desc)
  const history = applications.slice(1);
  const status = current.status;
  const statusInfo = STATUS_LABELS[status] || { label: status, color: 'bg-gray-100 text-gray-700' };
  const outstanding = (current.totalRepayment || 0) - (current.totalPaid || 0);

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">

      {/* Header */}
      <div className="flex items-start justify-between animate-fade-in-up">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">My Loans</h1>
          <p className="text-slate-500 mt-1">
            {applications.length === 1
              ? 'Your loan application'
              : `${applications.length} loan applications`}
          </p>
        </div>
        {canApplyNew && (
          <Link
            href="/borrower/details"
            className="inline-flex items-center gap-2 bg-primary-600 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-primary-700 transition-all shadow-md hover:shadow-lg text-sm"
          >
            <Plus className="w-4 h-4" />
            Apply New Loan
          </Link>
        )}
      </div>

      {/* Current / Active Loan */}
      <div className="animate-fade-in-up delay-100">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
          {status === 'closed' || status === 'rejected' ? 'Latest Application' : 'Active Application'}
        </p>

        {/* Status Banner */}
        <Card className="p-6 mb-4">
          <div className="flex items-start gap-4">
            <div className="mt-0.5 flex-shrink-0">{STATUS_ICONS[status]}</div>
            <div className="flex-1">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <h2 className="font-display font-bold text-slate-800 text-lg">
                  {status === 'incomplete' && 'Application Incomplete'}
                  {status === 'applied' && 'Under Review'}
                  {status === 'sanctioned' && '🎉 Loan Sanctioned!'}
                  {status === 'rejected' && 'Application Rejected'}
                  {status === 'disbursed' && 'Loan Active'}
                  {status === 'closed' && '✅ Loan Closed'}
                </h2>
                <Badge label={statusInfo.label} color={statusInfo.color} />
              </div>
              <p className="text-slate-500 text-sm mt-1.5">
                {status === 'rejected'
                  ? (current.rejectionReason || STATUS_MESSAGE[status])
                  : STATUS_MESSAGE[status]}
              </p>
              {status === 'incomplete' && (
                <Link
                  href="/borrower/details"
                  className="inline-flex items-center gap-1.5 mt-3 text-sm font-semibold text-primary-600 hover:text-primary-800"
                >
                  Continue Application <ArrowRight className="w-4 h-4" />
                </Link>
              )}
              {(status === 'closed' || status === 'rejected') && canApplyNew && (
                <Link
                  href="/borrower/details"
                  className="inline-flex items-center gap-1.5 mt-3 text-sm font-semibold text-primary-600 hover:text-primary-800"
                >
                  <Plus className="w-4 h-4" /> Apply for a New Loan
                </Link>
              )}
            </div>
          </div>
        </Card>

        {/* Loan Details */}
        {current.loanAmount && (
          <Card className="mb-4">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="font-display font-bold text-slate-800">Loan Details</h3>
            </div>
            <div className="p-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
              <Detail label="Loan Amount" value={formatCurrency(current.loanAmount)} />
              <Detail label="Tenure" value={`${current.tenure} days`} />
              <Detail label="Interest Rate" value="12% p.a." />
              <Detail label="Interest (SI)" value={formatCurrency(current.simpleInterest)} />
              <Detail label="Total Repayment" value={formatCurrency(current.totalRepayment)} highlight />
              <Detail label="Total Paid" value={formatCurrency(current.totalPaid || 0)} />
            </div>

            {status === 'disbursed' && (
              <div className="px-6 pb-5">
                <div className="bg-slate-50 rounded-xl p-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-600 font-medium">Repayment Progress</span>
                    <span className="font-semibold text-slate-800">
                      {Math.round(((current.totalPaid || 0) / current.totalRepayment) * 100)}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2.5">
                    <div
                      className="bg-accent-500 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, ((current.totalPaid || 0) / current.totalRepayment) * 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-slate-500 mt-2">
                    <span>Paid: {formatCurrency(current.totalPaid || 0)}</span>
                    <span>Remaining: {formatCurrency(outstanding)}</span>
                  </div>
                </div>
              </div>
            )}
          </Card>
        )}

        {/* Payment History */}
        {current.payments?.length > 0 && (
          <Card className="mb-4">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="font-display font-bold text-slate-800">Payment History</h3>
            </div>
            <div className="divide-y divide-slate-50">
              {current.payments.map((p, i) => (
                <div key={i} className="px-6 py-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{formatCurrency(p.amount)}</p>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">UTR: {p.utrNumber}</p>
                  </div>
                  <span className="text-sm text-slate-500">{formatDate(p.date)}</span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Timeline */}
        <Card className="p-6">
          <h3 className="font-display font-bold text-slate-800 mb-4">Timeline</h3>
          <div className="space-y-3">
            <TimelineItem done label="Application Created" date={formatDate(current.createdAt)} />
            <TimelineItem done={['applied','sanctioned','rejected','disbursed','closed'].includes(status)} label="Loan Applied" />
            <TimelineItem done={['sanctioned','disbursed','closed'].includes(status)} label="Sanctioned" date={current.sanctionedAt ? formatDate(current.sanctionedAt) : undefined} />
            <TimelineItem done={['disbursed','closed'].includes(status)} label="Disbursed" date={current.disbursedAt ? formatDate(current.disbursedAt) : undefined} />
            <TimelineItem done={status === 'closed'} label="Closed / Fully Repaid" />
          </div>
        </Card>
      </div>

      {/* Loan History */}
      {history.length > 0 && (
        <div className="animate-fade-in-up delay-200">
          <button
            onClick={() => setShowHistory(h => !h)}
            className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 mb-3 transition-colors"
          >
            <History className="w-4 h-4" />
            Loan History ({history.length} previous {history.length === 1 ? 'loan' : 'loans'})
            {showHistory ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showHistory && (
            <div className="space-y-3">
              {history.map((app, i) => {
                const si = STATUS_LABELS[app.status] || { label: app.status, color: 'bg-gray-100 text-gray-700' };
                return (
                  <Card key={app._id} className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="text-xs text-slate-400 mb-1">{formatDate(app.createdAt)}</p>
                        <p className="font-semibold text-slate-800">
                          {app.loanAmount ? formatCurrency(app.loanAmount) : 'No amount set'}
                        </p>
                        {app.tenure && (
                          <p className="text-xs text-slate-500 mt-0.5">{app.tenure} days · {formatCurrency(app.totalRepayment)} total</p>
                        )}
                      </div>
                      <Badge label={si.label} color={si.color} />
                    </div>

                    {app.status === 'closed' && (
                      <div className="text-xs text-accent-600 font-medium bg-green-50 px-3 py-1.5 rounded-lg">
                        ✓ Fully repaid — {formatCurrency(app.totalPaid)}
                      </div>
                    )}
                    {app.status === 'rejected' && app.rejectionReason && (
                      <div className="text-xs text-red-600 bg-red-50 px-3 py-1.5 rounded-lg">
                        Rejected: {app.rejectionReason}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Detail({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-xl p-3 ${highlight ? 'bg-primary-50' : 'bg-slate-50'}`}>
      <p className="text-xs text-slate-500 mb-0.5">{label}</p>
      <p className={`font-semibold text-sm ${highlight ? 'text-primary-700' : 'text-slate-800'}`}>{value}</p>
    </div>
  );
}

function TimelineItem({ done, label, date }: { done: boolean; label: string; date?: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className={`w-4 h-4 rounded-full flex-shrink-0 ${done ? 'bg-accent-500' : 'bg-slate-200'}`} />
      <div className="flex-1 flex items-center justify-between">
        <span className={`text-sm font-medium ${done ? 'text-slate-800' : 'text-slate-400'}`}>{label}</span>
        {date && <span className="text-xs text-slate-400">{date}</span>}
      </div>
    </div>
  );
}
