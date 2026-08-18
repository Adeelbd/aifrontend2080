'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getInvoices } from '../../src/lib/api';

type Invoice = {
  id: string;
  invoiceNumber: string;
  description: string;
  amount: number;
  dueDate: string;
  status: 'PENDING' | 'PAID' | 'OVERDUE';
  customer?: {
    name: string;
    email?: string;
  };
};

export default function Home() {
  const [activePage, setActivePage] = useState('Dashboard');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const router = useRouter();

  // =========================
  // Logout
  // =========================
  function handleLogout() {
    localStorage.removeItem('access_token');
    setMobileMenuOpen(false);
    router.push('/login');
  }

  // =========================
  // Navigation
  // =========================
  function handleNavigation(page: string) {
    setActivePage(page);
    setMobileMenuOpen(false);
  }

  // =========================
  // Fetch invoices
  // =========================
  useEffect(() => {
    async function loadInvoices() {
      try {
        setLoading(true);
        setError('');

        const data = await getInvoices();

        setInvoices(data);
      } catch (err) {
        console.error('Failed to load invoices:', err);

        setError(
          'Failed to load invoices. Please login again or check your connection.',
        );
      } finally {
        setLoading(false);
      }
    }

    loadInvoices();
  }, []);

  // =========================
  // Statistics
  // =========================
  const totalInvoices = invoices.length;

  const pendingInvoices = invoices.filter(
    (invoice) => invoice.status === 'PENDING',
  ).length;

  const paidInvoices = invoices.filter(
    (invoice) => invoice.status === 'PAID',
  ).length;

  const overdueInvoices = invoices.filter(
    (invoice) => invoice.status === 'OVERDUE',
  ).length;

  // =========================
  // Search + filter
  // =========================
  const filteredInvoices = invoices.filter((invoice) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      invoice.invoiceNumber.toLowerCase().includes(searchText) ||
      invoice.customer?.name?.toLowerCase().includes(searchText) ||
      invoice.description.toLowerCase().includes(searchText);

    const matchesFilter =
      filter === 'ALL' || invoice.status === filter;

    return matchesSearch && matchesFilter;
  });

  // =========================
  // Status Badge
  // =========================
  function StatusBadge({
    status,
  }: {
    status: Invoice['status'];
  }) {
    if (status === 'PAID') {
      return (
        <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          Paid
        </span>
      );
    }

    if (status === 'OVERDUE') {
      return (
        <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
          Overdue
        </span>
      );
    }

    return (
      <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
        Pending
      </span>
    );
  }

  // =========================
  // Mobile Navigation
  // =========================
  function MobileNavigation() {
    return (
      <>
        {mobileMenuOpen && (
          <div className="absolute left-0 right-0 top-full z-50 border-b border-slate-200 bg-white shadow-lg lg:hidden">
            <nav className="p-4">

              <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Main Menu
              </p>

              <button
                onClick={() => handleNavigation('Dashboard')}
                className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                  activePage === 'Dashboard'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>▦</span>
                Dashboard
              </button>

              <button
                onClick={() => handleNavigation('Invoices')}
                className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                  activePage === 'Invoices'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>▤</span>
                Invoices
              </button>

              <button
                onClick={() => handleNavigation('Customers')}
                className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                  activePage === 'Customers'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>♙</span>
                Customers
              </button>

              <button
                onClick={() => handleNavigation('Reminders')}
                className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                  activePage === 'Reminders'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>◷</span>
                Reminders
              </button>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  router.push('/ai');
                }}
                className="mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                <span>✦</span>
                AI Assistant
              </button>

              <p className="mb-3 mt-6 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                System
              </p>

              <button
                onClick={() => handleNavigation('Settings')}
                className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                  activePage === 'Settings'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>⚙</span>
                Settings
              </button>

              <div className="mt-4 border-t border-slate-200 pt-4">

                <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-200 font-semibold text-slate-700">
                    AA
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      Adeel Ahmed
                    </p>

                    <p className="truncate text-xs text-slate-500">
                      Administrator
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="mt-3 flex w-full items-center justify-center rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-100"
                >
                  Logout
                </button>

              </div>
            </nav>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-50 text-slate-900">

      <div className="flex min-h-screen">

        {/* =====================================================
            DESKTOP SIDEBAR
        ===================================================== */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">

          {/* Logo */}
          <div className="flex h-20 items-center border-b border-slate-200 px-6">
            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-lg font-bold text-white">
                AI
              </div>

              <div>
                <h1 className="text-lg font-bold text-slate-900">
                  InvoiceAI
                </h1>

                <p className="text-xs text-slate-500">
                  Management Platform
                </p>
              </div>

            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6">

            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Main Menu
            </p>

            <button
              onClick={() => handleNavigation('Dashboard')}
              className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                activePage === 'Dashboard'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>▦</span>
              Dashboard
            </button>

            <button
              onClick={() => handleNavigation('Invoices')}
              className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                activePage === 'Invoices'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>▤</span>
              Invoices
            </button>

            <button
              onClick={() => handleNavigation('Customers')}
              className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                activePage === 'Customers'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>♙</span>
              Customers
            </button>

            <button
              onClick={() => handleNavigation('Reminders')}
              className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                activePage === 'Reminders'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>◷</span>
              Reminders
            </button>

            <button
              onClick={() => router.push('/ai')}
              className="mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              <span>✦</span>
              AI Assistant
            </button>

            <p className="mb-3 mt-8 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              System
            </p>

            <button
              onClick={() => handleNavigation('Settings')}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                activePage === 'Settings'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>⚙</span>
              Settings
            </button>

          </nav>

          {/* User */}
          <div className="border-t border-slate-200 p-4">

            <div className="rounded-xl bg-slate-50 p-3">

              <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-200 font-semibold text-slate-700">
                  AA
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    Adeel Ahmed
                  </p>

                  <p className="truncate text-xs text-slate-500">
                    Administrator
                  </p>
                </div>

              </div>

              <button
                onClick={handleLogout}
                className="mt-3 flex w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                Logout
              </button>

            </div>

          </div>

        </aside>

        {/* =====================================================
            MAIN
        ===================================================== */}
        <main className="min-w-0 flex-1">

          {/* =====================================================
              HEADER
          ===================================================== */}
          <header className="relative flex min-h-20 items-center border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-10">

            {/* Mobile Menu */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="mr-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-xl text-slate-700 lg:hidden"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? '✕' : '☰'}
            </button>

            <div className="min-w-0 flex-1">

              <p className="text-xs text-slate-500 sm:text-sm">
                Welcome back
              </p>

              <h2 className="truncate text-lg font-bold text-slate-900 sm:text-xl">
                {activePage}
              </h2>

            </div>

            <div className="ml-3 flex shrink-0 items-center gap-2">

              {/* Notifications */}
              <button
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                aria-label="Notifications"
              >
                🔔
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
              </button>

              {/* Create */}
              <button
                onClick={() => router.push('/invoices/create')}
                className="flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 sm:px-4"
              >
                <span>+</span>

                <span className="hidden sm:inline">
                  Create Invoice
                </span>

                <span className="sm:hidden">
                  Create
                </span>
              </button>

            </div>

            <MobileNavigation />

          </header>

          {/* =====================================================
              CONTENT
          ===================================================== */}
          <div className="w-full p-4 sm:p-6 lg:p-10">

            {/* Heading */}
            <div className="mb-6 sm:mb-8">

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Invoice Management
              </h1>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Manage invoices, payments and customer billing from one place.
              </p>

            </div>

            {/* =====================================================
                STATISTICS
            ===================================================== */}
            <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">

              {/* Total */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

                <div className="flex items-start justify-between gap-2">

                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500 sm:text-sm">
                      Total Invoices
                    </p>

                    <h3 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                      {totalInvoices}
                    </h3>

                    <p className="mt-2 text-[11px] text-slate-500 sm:text-xs">
                      All invoices
                    </p>
                  </div>

                  <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xl sm:flex">
                    ▤
                  </div>

                </div>

              </div>

              {/* Pending */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

                <div className="flex items-start justify-between gap-2">

                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500 sm:text-sm">
                      Pending
                    </p>

                    <h3 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                      {pendingInvoices}
                    </h3>

                    <p className="mt-2 text-[11px] text-amber-600 sm:text-xs">
                      Awaiting payment
                    </p>
                  </div>

                  <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-xl sm:flex">
                    ◷
                  </div>

                </div>

              </div>

              {/* Paid */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

                <div className="flex items-start justify-between gap-2">

                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500 sm:text-sm">
                      Paid
                    </p>

                    <h3 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                      {paidInvoices}
                    </h3>

                    <p className="mt-2 text-[11px] text-emerald-600 sm:text-xs">
                      Successfully paid
                    </p>
                  </div>

                  <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-xl sm:flex">
                    ✓
                  </div>

                </div>

              </div>

              {/* Overdue */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

                <div className="flex items-start justify-between gap-2">

                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500 sm:text-sm">
                      Overdue
                    </p>

                    <h3 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                      {overdueInvoices}
                    </h3>

                    <p className="mt-2 text-[11px] text-red-600 sm:text-xs">
                      Requires attention
                    </p>
                  </div>

                  <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-xl sm:flex">
                    !
                  </div>

                </div>

              </div>

            </div>

            {/* =====================================================
                INVOICES
            ===================================================== */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:mt-8">

              {/* Header */}
              <div className="border-b border-slate-200 p-4 sm:p-6">

                <div className="mb-4">
                  <h2 className="text-lg font-bold text-slate-900">
                    Recent Invoices
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Track your latest invoices and payment status.
                  </p>
                </div>

                {/* Search + Filter */}
                <div className="flex w-full flex-col gap-3 sm:flex-row">

                  <div className="relative min-w-0 flex-1">

                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                      ⌕
                    </span>

                    <input
                      type="text"
                      placeholder="Search invoices..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-9 pr-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-400 focus:bg-white"
                    />

                  </div>

                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none sm:w-40"
                  >
                    <option value="ALL">All Status</option>
                    <option value="PENDING">Pending</option>
                    <option value="PAID">Paid</option>
                    <option value="OVERDUE">Overdue</option>
                  </select>

                </div>

              </div>

              {/* Loading */}
              {loading && (
                <div className="px-6 py-12 text-center">
                  <p className="text-sm text-slate-500">
                    Loading invoices...
                  </p>
                </div>
              )}

              {/* Error */}
              {!loading && error && (
                <div className="px-5 py-12 text-center sm:px-6">

                  <p className="font-semibold text-red-600">
                    {error}
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Check your login and backend connection.
                  </p>

                  <button
                    onClick={() => router.push('/login')}
                    className="mt-5 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white"
                  >
                    Login Again
                  </button>

                </div>
              )}

              {/* =====================================================
                  DESKTOP TABLE
              ===================================================== */}
              {!loading && !error && (
                <>
                  <div className="hidden overflow-x-auto lg:block">

                    <table className="w-full">

                      <thead className="bg-slate-50">
                        <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500">

                          <th className="px-6 py-4">
                            Invoice
                          </th>

                          <th className="px-6 py-4">
                            Customer
                          </th>

                          <th className="px-6 py-4">
                            Description
                          </th>

                          <th className="px-6 py-4">
                            Amount
                          </th>

                          <th className="px-6 py-4">
                            Due Date
                          </th>

                          <th className="px-6 py-4">
                            Status
                          </th>

                          <th className="px-6 py-4">
                            Action
                          </th>

                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">

                        {filteredInvoices.map((invoice) => (

                          <tr
                            key={invoice.id}
                            className="transition hover:bg-slate-50"
                          >

                            <td className="px-6 py-5">
                              <p className="font-semibold text-slate-900">
                                {invoice.invoiceNumber}
                              </p>
                            </td>

                            <td className="px-6 py-5">
                              <p className="font-medium text-slate-900">
                                {invoice.customer?.name || 'Unknown Customer'}
                              </p>
                            </td>

                            <td className="max-w-xs px-6 py-5 text-sm text-slate-500">
                              <p className="break-words">
                                {invoice.description}
                              </p>
                            </td>

                            <td className="whitespace-nowrap px-6 py-5 font-semibold text-slate-900">
                              ${invoice.amount.toLocaleString()}
                            </td>

                            <td className="whitespace-nowrap px-6 py-5 text-sm text-slate-500">
                              {new Date(invoice.dueDate).toLocaleDateString(
                                'en-US',
                                {
                                  month: 'short',
                                  day: '2-digit',
                                  year: 'numeric',
                                },
                              )}
                            </td>

                            <td className="px-6 py-5">
                              <StatusBadge status={invoice.status} />
                            </td>

                            <td className="px-6 py-5">

                              <button
                                onClick={() =>
                                  router.push(`/invoices/${invoice.id}`)
                                }
                                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                View
                              </button>

                            </td>

                          </tr>

                        ))}

                      </tbody>

                    </table>

                  </div>

                  {/* =====================================================
                      MOBILE INVOICE CARDS
                  ===================================================== */}
                  <div className="divide-y divide-slate-100 lg:hidden">

                    {filteredInvoices.map((invoice) => (

                      <div
                        key={invoice.id}
                        className="p-4 sm:p-5"
                      >

                        {/* Top */}
                        <div className="flex items-start justify-between gap-3">

                          <div className="min-w-0">

                            <p className="text-sm font-bold text-slate-900">
                              {invoice.invoiceNumber}
                            </p>

                            <p className="mt-1 truncate text-sm font-medium text-slate-700">
                              {invoice.customer?.name || 'Unknown Customer'}
                            </p>

                          </div>

                          <StatusBadge status={invoice.status} />

                        </div>

                        {/* Description */}
                        <div className="mt-4">

                          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                            Description
                          </p>

                          <p className="mt-1 break-words text-sm text-slate-600">
                            {invoice.description}
                          </p>

                        </div>

                        {/* Details */}
                        <div className="mt-4 grid grid-cols-2 gap-4">

                          <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                              Amount
                            </p>

                            <p className="mt-1 text-sm font-bold text-slate-900">
                              ${invoice.amount.toLocaleString()}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                              Due Date
                            </p>

                            <p className="mt-1 text-sm text-slate-600">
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

                        {/* View Button */}
                        <button
                          onClick={() =>
                            router.push(`/invoices/${invoice.id}`)
                          }
                          className="mt-5 flex w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          View Invoice
                        </button>

                      </div>

                    ))}

                  </div>
                </>
              )}

              {/* No invoices */}
              {!loading &&
                !error &&
                filteredInvoices.length === 0 && (
                  <div className="px-6 py-12 text-center">

                    <p className="font-semibold text-slate-900">
                      No invoices found
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Try changing your search or status filter.
                    </p>

                  </div>
                )}

              {/* Footer */}
              {!loading && !error && (
                <div className="border-t border-slate-200 px-4 py-4 sm:px-6">

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                    <p className="text-sm text-slate-500">
                      Showing {filteredInvoices.length} of {invoices.length}{' '}
                      invoices
                    </p>

                    <button
                      onClick={() => setActivePage('Invoices')}
                      className="text-left text-sm font-semibold text-slate-700 hover:text-slate-900 sm:text-right"
                    >
                      View all invoices →
                    </button>

                  </div>

                </div>
              )}

            </div>

          </div>

        </main>

      </div>
    </div>
  );
} 