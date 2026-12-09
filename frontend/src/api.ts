import { Employee, EmployeeInput } from './types';

// Thrown for any non-2xx response. `fields` holds per-field messages
// when the backend sends them (validation and duplicate errors).
export class ApiError extends Error {
  constructor(message: string, public fields: Record<string, string> = {}) {
    super(message);
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const body = await res.json().catch(() => null);

  if (!res.ok) {
    const message = Array.isArray(body?.message) ? body.message[0] : body?.message;
    throw new ApiError(message ?? 'Something went wrong', body?.errors ?? {});
  }
  return body as T;
}

export const api = {
  list: (search: string, department: string) => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (department) params.set('department', department);
    return request<Employee[]>(`/employees?${params}`);
  },
  departments: () => request<string[]>('/employees/departments'),
  create: (data: EmployeeInput) =>
    request<Employee>('/employees', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: EmployeeInput) =>
    request<Employee>(`/employees/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deactivate: (id: number) =>
    request<Employee>(`/employees/${id}/deactivate`, { method: 'PATCH' }),
};
