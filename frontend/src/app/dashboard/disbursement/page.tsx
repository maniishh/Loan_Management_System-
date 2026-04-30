'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { Button, Card, Badge, PageLoader } from '@/components/ui';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Banknote, SendHorizonal } from 'lucide-react';

interface Application {
  _id: string;
  borrower: { name: string; email: string };
  fullName: string;
  loanAmount: number;
  tenure: number;
  totalRepayment: number;
  sanctionedAt: string;
  sanctionedBy: { name: string };
}

export default function DisbursementPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [disbursing, setDisbursing] = useState<string | null>(null);

  const fetchData = () => {
    setLoading(true);
    api.get('/applications/sanctioned')
      .then(res => setApplications(res.data.applications))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const handleDisburse = async (id: string) => {
    setDisbursing(id);
    try {
      await api.patch(`/applications/${id}/disburse`);
      toast.success('Loan disbursed! Funds released to borrower.');
      fetchData();
    } catch {
      toast.error('Failed to disburse loan');
    } finally {
      setDisbursing(null);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900">Disbursement</h1>
        <p className="text-slate-500 text-sm mt-1">Release funds for sanctioned loans</p>
      </div>

      {applications.length === 0 ? (
        <Card className="py-20 text-center">
          <Banknote className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">No sanctioned loans pending</p>
          <p className="text-slate-400 text-sm mt-1">Nothing to disburse right now</p>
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
                  <Badge label="Sanctioned" color="bg-purple-100 text-purple-800" />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                  <InfoItem label="Loan Amount" value={formatCurrency(app.loanAmount)} highlight />
                  <InfoItem label="Tenure" value={`${app.tenure} days`} />
                  <InfoItem label="Total Repayment" value={formatCurrency(app.totalRepayment)} />
                  <InfoItem label="Sanctioned On" value={formatDate(app.sanctionedAt)} />
                </div>

                {app.sanctionedBy && (
                  <p className="text-xs text-slate-400 mb-4">
                    Sanctioned by: <span className="font-semibold text-slate-600">{app.sanctionedBy.name}</span>
                  </p>
                )}

                <Button
                  variant="success"
                  onClick={() => handleDisburse(app._id)}
                  loading={disbursing === app._id}
                  className="w-full"
                >
                  <SendHorizonal className="w-4 h-4" />
                  Disburse — Release Funds
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function InfoItem({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div>
      <p className="text-xs text-slate-500 mb-0.5">{label}</p>
      <p className={`text-sm font-semibold ${highlight ? 'text-primary-700' : 'text-slate-800'}`}>{value}</p>
    </div>
  );
}
