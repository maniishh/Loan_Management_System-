'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { Button, Card, Badge, Input, PageLoader } from '@/components/ui';
import { formatCurrency, formatDate } from '@/lib/utils';
import { CreditCard, Plus, ChevronDown, ChevronUp } from 'lucide-react';

interface Payment { utrNumber: string; amount: number; date: string; }
interface Application {
  _id: string;
  borrower: { name: string; email: string };
  fullName: string;
  loanAmount: number;
  tenure: number;
  totalRepayment: number;
  totalPaid: number;
  status: string;
  disbursedAt: string;
  payments: Payment[];
}

export default function CollectionPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [paymentForm, setPaymentForm] = useState<Record<string, { utrNumber: string; amount: string; date: string }>>({});
  const [submitting, setSubmitting] = useState<string | null>(null);

  const fetchData = () => {
    setLoading(true);
    api.get('/applications/disbursed')
      .then(res => setApplications(res.data.applications))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const getForm = (id: string) =>
    paymentForm[id] || { utrNumber: '', amount: '', date: new Date().toISOString().split('T')[0] };

  const setForm = (id: string, field: string, value: string) => {
    setPaymentForm(prev => ({ ...prev, [id]: { ...getForm(id), [field]: value } }));
  };

  const handlePayment = async (app: Application) => {
    const form = getForm(app._id);
    if (!form.utrNumber || !form.amount || !form.date) {
      toast.error('All payment fields are required');
      return;
    }
    setSubmitting(app._id);
    try {
      const res = await api.post(`/applications/${app._id}/payment`, {
        utrNumber: form.utrNumber,
        amount: Number(form.amount),
        date: form.date,
      });
      toast.success(res.data.message);
      setPaymentForm(prev => ({ ...prev, [app._id]: { utrNumber: '', amount: '', date: new Date().toISOString().split('T')[0] } }));
      fetchData();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Payment failed');
    } finally {
      setSubmitting(null);
    }
  };

  if (loading) return <PageLoader />;

  const active = applications.filter(a => a.status === 'disbursed');
  const closed = applications.filter(a => a.status === 'closed');

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900">Collection</h1>
        <p className="text-slate-500 text-sm mt-1">Record payments and track repayment progress</p>
      </div>

      {/* Active Loans */}
      <div>
        <h2 className="text-sm font-bold text-slate-600 uppercase tracking-wider mb-3">
          Active Loans ({active.length})
        </h2>
        {active.length === 0 ? (
          <Card className="py-12 text-center">
            <CreditCard className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-slate-500 text-sm">No active loans</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {active.map(app => {
              const outstanding = app.totalRepayment - app.totalPaid;
              const progress = Math.min(100, (app.totalPaid / app.totalRepayment) * 100);
              const isExpanded = expanded === app._id;
              const form = getForm(app._id);

              return (
                <Card key={app._id} className="overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-display font-bold text-slate-800">{app.fullName}</h3>
                        <p className="text-sm text-slate-500">{app.borrower?.email}</p>
                      </div>
                      <Badge label="Disbursed" color="bg-green-100 text-green-800" />
                    </div>

                    {/* Progress */}
                    <div className="mb-4">
                      <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                        <span>Paid: {formatCurrency(app.totalPaid)}</span>
                        <span>{Math.round(progress)}% complete</span>
                        <span>Outstanding: {formatCurrency(outstanding)}</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2.5">
                        <div
                          className="bg-accent-500 h-2.5 rounded-full transition-all duration-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3 mb-4">
                      <InfoItem label="Loan Amount" value={formatCurrency(app.loanAmount)} />
                      <InfoItem label="Total Repayment" value={formatCurrency(app.totalRepayment)} />
                      <InfoItem label="Disbursed On" value={formatDate(app.disbursedAt)} />
                    </div>

                    {/* Record Payment */}
                    <div className="border-t border-slate-100 pt-4">
                      <button
                        onClick={() => setExpanded(isExpanded ? null : app._id)}
                        className="flex items-center gap-2 text-sm font-semibold text-primary-600 hover:text-primary-800 mb-3"
                      >
                        <Plus className="w-4 h-4" />
                        Record Payment
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>

                      {isExpanded && (
                        <div className="space-y-3 animate-fade-in">
                          <Input
                            label="UTR Number"
                            value={form.utrNumber}
                            onChange={e => setForm(app._id, 'utrNumber', e.target.value)}
                            placeholder="Unique Transaction Reference"
                            hint="Must be unique across all payments"
                          />
                          <div className="grid grid-cols-2 gap-3">
                            <Input
                              label="Amount (₹)"
                              type="number"
                              value={form.amount}
                              onChange={e => setForm(app._id, 'amount', e.target.value)}
                              placeholder={`Max: ${outstanding}`}
                              min={1}
                              max={outstanding}
                            />
                            <Input
                              label="Payment Date"
                              type="date"
                              value={form.date}
                              onChange={e => setForm(app._id, 'date', e.target.value)}
                            />
                          </div>
                          <Button
                            onClick={() => handlePayment(app)}
                            loading={submitting === app._id}
                            className="w-full"
                          >
                            Submit Payment
                          </Button>
                        </div>
                      )}

                      {/* Payment history */}
                      {app.payments?.length > 0 && (
                        <div className="mt-3 space-y-2">
                          {app.payments.map((p, i) => (
                            <div key={i} className="flex justify-between items-center bg-slate-50 rounded-lg px-3 py-2">
                              <div>
                                <span className="text-sm font-semibold text-slate-700">{formatCurrency(p.amount)}</span>
                                <span className="text-xs text-slate-400 ml-2 font-mono">UTR: {p.utrNumber}</span>
                              </div>
                              <span className="text-xs text-slate-500">{formatDate(p.date)}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Closed Loans */}
      {closed.length > 0 && (
        <div>
          <h2 className="text-sm font-bold text-slate-600 uppercase tracking-wider mb-3">
            Closed Loans ({closed.length})
          </h2>
          <div className="space-y-3">
            {closed.map(app => (
              <Card key={app._id} className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-800">{app.fullName}</h3>
                    <p className="text-sm text-slate-500">
                      {formatCurrency(app.totalRepayment)} fully repaid
                    </p>
                  </div>
                  <Badge label="Closed" color="bg-gray-100 text-gray-700" />
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-500 mb-0.5">{label}</p>
      <p className="text-sm font-semibold text-slate-800">{value}</p>
    </div>
  );
}
