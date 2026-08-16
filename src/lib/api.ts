const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

/**
 * Get the JWT token saved during login.
 */
function getAuthToken() {
  if (typeof window === 'undefined') {
    return null;
  }

  return localStorage.getItem('access_token');
}

/**
 * Headers used for authenticated API requests.
 */
function getAuthHeaders() {
  const token = getAuthToken();

  return {
    'Content-Type': 'application/json',
    ...(token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {}),
  };
}

/**
 * Get all invoices belonging to the logged-in user.
 */
export async function getInvoices() {
  const response = await fetch(`${API_URL}/invoices`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('You are not authenticated. Please login again.');
    }

    throw new Error('Failed to fetch invoices');
  }

  return response.json();
}

/**
 * Get one invoice belonging to the logged-in user.
 */
export async function getInvoice(id: string) {
  const response = await fetch(`${API_URL}/invoices/${id}`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('You are not authenticated. Please login again.');
    }

    if (response.status === 404) {
      throw new Error('Invoice not found');
    }

    throw new Error('Failed to fetch invoice');
  }

  return response.json();
}

/**
 * Create an invoice for the logged-in user.
 */
export async function createInvoice(data: {
  customerName: string;
  customerEmail: string;
  description: string;
  amount: number;
  dueDate: string;
}) {
  const response = await fetch(`${API_URL}/invoices`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('You are not authenticated. Please login again.');
    }

    const errorData = await response.json().catch(() => null);

    throw new Error(
      Array.isArray(errorData?.message)
        ? errorData.message.join(', ')
        : errorData?.message || 'Failed to create invoice',
    );
  }

  return response.json();
}

/**
 * Update an invoice belonging to the logged-in user.
 */
export async function updateInvoice(
  id: string,
  data: {
    status?: 'PENDING' | 'PAID' | 'OVERDUE';
    description?: string;
    amount?: number;
    dueDate?: string;
  },
) {
  const response = await fetch(`${API_URL}/invoices/${id}`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('You are not authenticated. Please login again.');
    }

    if (response.status === 404) {
      throw new Error('Invoice not found');
    }

    const errorData = await response.json().catch(() => null);

    throw new Error(
      Array.isArray(errorData?.message)
        ? errorData.message.join(', ')
        : errorData?.message || 'Failed to update invoice',
    );
  }

  return response.json();
}