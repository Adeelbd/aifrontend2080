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
    localStorage.removeItem('token');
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
          'Failed to load invoices. Make sure the backend is running.',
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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">

        {/* =========================
            Desktop Sidebar
        ========================= */}
        <aside className="hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">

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

            {/* Dashboard */}
            <button
              onClick={() => handleNavigation('Dashboard')}
              className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                activePage === 'Dashboard'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>▦</span>
              Dashboard
            </button>

            {/* Invoices */}
            <button
              onClick={() => handleNavigation('Invoices')}
              className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                activePage === 'Invoices'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>▤</span>
              Invoices
            </button>

            {/* Customers */}
            <button
              onClick={() => handleNavigation('Customers')}
              className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                activePage === 'Customers'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>♙</span>
              Customers
            </button>

            {/* Reminders */}
            <button
              onClick={() => handleNavigation('Reminders')}
              className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                activePage === 'Reminders'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>◷</span>
              Reminders
            </button>

            {/* AI Assistant */}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                router.push('/ai');
              }}
              className="mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              <span>✦</span>
              AI Assistant
            </button>

            <p className="mb-3 mt-8 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              System
            </p>

            {/* Settings */}
            <button
              onClick={() => handleNavigation('Settings')}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                activePage === 'Settings'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>⚙</span>
              Settings
            </button>

          </nav>

          {/* =========================
              User + Logout
          ========================= */}
          <div className="border-t border-slate-200 p-4">

            <div className="rounded-xl bg-slate-50 p-3">

              {/* User */}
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

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="mt-3 flex w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                Logout
              </button>

            </div>

          </div>

        </aside>

        {/* =========================
            Main Content
        ========================= */}
        <main className="flex-1">

          {/* =========================
              Header
          ========================= */}
          <header className="relative flex min-h-20 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-10">

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="mr-3 flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-xl text-slate-700 transition hover:bg-slate-50 lg:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? '✕' : '☰'}
            </button>

            <div className="flex-1">
              <p className="text-sm text-slate-500">
                Welcome back
              </p>

              <h2 className="text-xl font-bold text-slate-900">
                {activePage}
              </h2>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">

              {/* Notifications */}
              <button
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                aria-label="Notifications"
              >
                🔔

                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
              </button>

              {/* Create Invoice */}
              <button
                onClick={() => router.push('/invoices/create')}
                className="flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 sm:px-4"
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

            {/* =========================
                Mobile Menu
            ========================= */}
            {mobileMenuOpen && (
              <div className="absolute left-0 right-0 top-20 z-50 border-b border-slate-200 bg-white shadow-lg lg:hidden">

                <nav className="p-4">

                  <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Main Menu
                  </p>

                  {/* Dashboard */}
                  <button
                    onClick={() => handleNavigation('Dashboard')}
                    className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                      activePage === 'Dashboard'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span>▦</span>
                    Dashboard
                  </button>

                  {/* Invoices */}
                  <button
                    onClick={() => handleNavigation('Invoices')}
                    className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                      activePage === 'Invoices'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span>▤</span>
                    Invoices
                  </button>

                  {/* Customers */}
                  <button
                    onClick={() => handleNavigation('Customers')}
                    className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                      activePage === 'Customers'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span>♙</span>
                    Customers
                  </button>

                  {/* Reminders */}
                  <button
                    onClick={() => handleNavigation('Reminders')}
                    className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                      activePage === 'Reminders'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span>◷</span>
                    Reminders
                  </button>

                  {/* AI Assistant */}
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      router.push('/ai');
                    }}
                    className="mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
                  >
                    <span>✦</span>
                    AI Assistant
                  </button>

                  <p className="mb-3 mt-6 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    System
                  </p>

                  {/* Settings */}
                  <button
                    onClick={() => handleNavigation('Settings')}
                    className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                      activePage === 'Settings'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span>⚙</span>
                    Settings
                  </button>

                  {/* Mobile User */}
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

                    {/* Mobile Logout */}
                    <button
                      onClick={handleLogout}
                      className="mt-3 flex w-full items-center justify-center rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                    >
                      Logout
                    </button>

                  </div>

                </nav>

              </div>
            )}

          </header>

          {/* =========================
              Dashboard Content
          ========================= */}
          <div className="p-4 sm:p-6 lg:p-10">

            {/* Heading */}
            <div className="mb-8">

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Invoice Management
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Manage invoices, payments and customer billing from one place.
              </p>

            </div>

            {/* =========================
                Statistics
            ========================= */}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

              {/* Total */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">

                <div className="flex items-center justify-between">

                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Total Invoices
                    </p>

                    <h3 className="mt-2 text-3xl font-bold text-slate-900">
                      {totalInvoices}
                    </h3>

                    <p className="mt-2 text-xs text-slate-500">
                      All invoices
                    </p>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-xl">
                    ▤
                  </div>

                </div>

              </div>

              {/* Pending */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">

                <div className="flex items-center justify-between">

                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Pending
                    </p>

                    <h3 className="mt-2 text-3xl font-bold text-slate-900">
                      {pendingInvoices}
                    </h3>

                    <p className="mt-2 text-xs text-amber-600">
                      Awaiting payment
                    </p>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-xl">
                    ◷
                  </div>

                </div>

              </div>

              {/* Paid */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">

                <div className="flex items-center justify-between">

                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Paid
                    </p>

                    <h3 className="mt-2 text-3xl font-bold text-slate-900">
                      {paidInvoices}
                    </h3>

                    <p className="mt-2 text-xs text-emerald-600">
                      Successfully paid
                    </p>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-xl">
                    ✓
                  </div>

                </div>

              </div>

              {/* Overdue */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">

                <div className="flex items-center justify-between">

                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Overdue
                    </p>

                    <h3 className="mt-2 text-3xl font-bold text-slate-900">
                      {overdueInvoices}
                    </h3>

                    <p className="mt-2 text-xs text-red-600">
                      Requires attention
                    </p>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-xl">
                    !
                  </div>

                </div>

              </div>

            </div>

            {/* =========================
                Invoice Section
            ========================= */}
            <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

              {/* Table Header */}
              <div className="flex flex-col gap-4 border-b border-slate-200 p-4 sm:p-6 lg:flex-row lg:items-center lg:justify-between">

                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Recent Invoices
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Track your latest invoices and payment status.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">

                  {/* Search */}
                  <div className="relative">

                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                      ⌕
                    </span>

                    <input
                      type="text"
                      placeholder="Search invoices..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:bg-white sm:w-64"
                    />

                  </div>

                  {/* Filter */}
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none"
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
                <div className="px-6 py-12 text-center">

                  <p className="font-semibold text-red-600">
                    {error}
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Check your deployed backend connection.
                  </p>

                </div>
              )}

              {/* Table */}
              {!loading && !error && (
                <div className="overflow-x-auto">

                  <table className="w-full min-w-[900px]">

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

                          <td className="px-6 py-5 text-sm text-slate-500">
                            {invoice.description}
                          </td>

                          <td className="px-6 py-5 font-semibold text-slate-900">
                            ${invoice.amount.toLocaleString()}
                          </td>

                          <td className="px-6 py-5 text-sm text-slate-500">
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

                            {invoice.status === 'PAID' && (
                              <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                Paid
                              </span>
                            )}

                            {invoice.status === 'PENDING' && (
                              <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                                Pending
                              </span>
                            )}

                            {invoice.status === 'OVERDUE' && (
                              <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                                Overdue
                              </span>
                            )}

                          </td>

                          <td className="px-6 py-5">

                            <button
                              onClick={() =>
                                router.push(`/invoices/${invoice.id}`)
                              }
                              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
                            >
                              View
                            </button>

                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>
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
                <div className="flex flex-col gap-3 border-t border-slate-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">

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
              )}

            </div>

          </div>

        </main>

      </div>
    </div>
  );
}