'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getInvoice, updateInvoice } from '../../../src/lib/api';

type Invoice = {
  id: string;
  invoiceNumber: string;
  description: string;
  amount: number;
  issueDate: string;
  dueDate: string;
  status: 'PENDING' | 'PAID' | 'OVERDUE';
  customer?: {
    id: string;
    name: string;
    email?: string;
    company?: string | null;
  };
};

export default function InvoiceDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);

  const invoiceId = params.id as string;

  useEffect(() => {
    async function loadInvoice() {
      try {
        setLoading(true);
        setError('');

        const data = await getInvoice(invoiceId);

        setInvoice(data);
      } catch (err) {
        console.error('Failed to load invoice:', err);
        setError('Failed to load invoice.');
      } finally {
        setLoading(false);
      }
    }

    if (invoiceId) {
      loadInvoice();
    }
  }, [invoiceId]);

  async function handleMarkAsPaid() {
    if (!invoice) return;

    try {
      setUpdating(true);
      setError('');

      const updatedInvoice = await updateInvoice(invoice.id, {
        status: 'PAID',
      });

      setInvoice(updatedInvoice);
    } catch (err) {
      console.error('Failed to mark invoice as paid:', err);
      setError('Failed to mark invoice as paid. Please try again.');
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm text-slate-500">
          Loading invoice...
        </p>
      </main>
    );
  }

  if (error && !invoice) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-10">
        <div className="mx-auto max-w-3xl">
          <button
            onClick={() => router.push('/dashboard')}
            className="mb-6 text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            ← Back to Dashboard
          </button>

          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <p className="font-semibold text-red-700">
              {error || 'Invoice not found.'}
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (!invoice) {
    return null;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-4xl">

        {/* Back button */}
        <button
          onClick={() => router.push('/dashboard')}
          className="mb-6 text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          ← Back to Dashboard
        </button>

        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Invoice Details
            </p>

            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              {invoice.invoiceNumber}
            </h1>
          </div>

          {/* Status + Mark as Paid */}
          <div className="flex flex-col items-start gap-3 sm:items-end">

            {/* Status Badge */}
            {invoice.status === 'PAID' && (
              <span className="inline-flex rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
                Paid
              </span>
            )}

            {invoice.status === 'PENDING' && (
              <span className="inline-flex rounded-full bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700">
                Pending
              </span>
            )}

            {invoice.status === 'OVERDUE' && (
              <span className="inline-flex rounded-full bg-red-50 px-4 py-2 text-sm font-semibold text-red-700">
                Overdue
              </span>
            )}

            {/* Mark as Paid Button */}
            {invoice.status !== 'PAID' && (
              <button
                onClick={handleMarkAsPaid}
                disabled={updating}
                className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {updating ? 'Updating...' : 'Mark as Paid'}
              </button>
            )}
          </div>
        </div>

        {/* Update Error */}
        {error && invoice && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Invoice Card */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* Customer */}
          <div className="border-b border-slate-200 p-6 md:p-8">
            <h2 className="mb-5 text-lg font-bold text-slate-900">
              Customer
            </h2>

            <div className="grid gap-6 sm:grid-cols-2">

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Name
                </p>

                <p className="mt-2 font-semibold text-slate-900">
                  {invoice.customer?.name || 'Unknown Customer'}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Email
                </p>

                <p className="mt-2 text-slate-700">
                  {invoice.customer?.email || 'No email'}
                </p>
              </div>

              {invoice.customer?.company && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Company
                  </p>

                  <p className="mt-2 text-slate-700">
                    {invoice.customer.company}
                  </p>
                </div>
              )}

            </div>
          </div>

          {/* Invoice Information */}
          <div className="border-b border-slate-200 p-6 md:p-8">
            <h2 className="mb-5 text-lg font-bold text-slate-900">
              Invoice Information
            </h2>

            <div className="grid gap-6 sm:grid-cols-2">

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Description
                </p>

                <p className="mt-2 text-slate-700">
                  {invoice.description}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Amount
                </p>

                <p className="mt-2 text-2xl font-bold text-slate-900">
                  ${invoice.amount.toLocaleString()}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Issue Date
                </p>

                <p className="mt-2 text-slate-700">
                  {new Date(invoice.issueDate).toLocaleDateString(
                    'en-US',
                    {
                      month: 'short',
                      day: '2-digit',
                      year: 'numeric',
                    },
                  )}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Due Date
                </p>

                <p className="mt-2 text-slate-700">
                  {new Date(invoice.dueDate).toLocaleDateString(
                    'en-US',
                    {
                      month: 'short',
                      day: '2-digit',
                      year: 'numeric',
                    },
                  )}
                </p>
              </div>

            </div>
          </div>

          {/* Invoice ID */}
          <div className="bg-slate-50 p-6 md:p-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Invoice ID
            </p>

            <p className="mt-2 break-all font-mono text-sm text-slate-600">
              {invoice.id}
            </p>
          </div>

        </div>
      </div>
    </main>
  );
}