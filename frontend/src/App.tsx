import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from './api';
import EmployeeForm from './EmployeeForm';
import { Employee } from './types';

type Notice = { type: 'success' | 'error'; text: string } | null;

function useDebounce<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function App() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [formFor, setFormFor] = useState<Employee | 'new' | null>(null);
  const [toDeactivate, setToDeactivate] = useState<Employee | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

  const debouncedSearch = useDebounce(search);

  const employees = useQuery({
    queryKey: ['employees', debouncedSearch, department],
    queryFn: () => api.list(debouncedSearch, department),
  });
  const departments = useQuery({
    queryKey: ['departments'],
    queryFn: api.departments,
  });

  const deactivate = useMutation({
    mutationFn: (id: number) => api.deactivate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      setNotice({ type: 'success', text: 'Employee deactivated' });
    },
    onError: (err: ApiError) => setNotice({ type: 'error', text: err.message }),
    onSettled: () => setToDeactivate(null),
  });

  // let the message disappear on its own
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const rows = employees.data ?? [];
  const filtering = Boolean(debouncedSearch || department);

  return (
    <div className="page">
      <header className="header">
        <h1>Employee Directory</h1>
        <button className="btn primary" onClick={() => setFormFor('new')}>
          Add employee
        </button>
      </header>

      {notice && <div className={`banner ${notice.type}`}>{notice.text}</div>}

      <div className="toolbar">
        <input
          type="search"
          placeholder="Search by name or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search employees"
        />
        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          aria-label="Filter by department"
        >
          <option value="">All departments</option>
          {departments.data?.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Employee ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {employees.isLoading && (
              <tr>
                <td colSpan={6} className="message">Loading…</td>
              </tr>
            )}
            {employees.isError && (
              <tr>
                <td colSpan={6} className="message error-text">
                  Could not load employees.{' '}
                  <button className="link" onClick={() => employees.refetch()}>Try again</button>
                </td>
              </tr>
            )}
            {employees.isSuccess && rows.length === 0 && (
              <tr>
                <td colSpan={6} className="message">
                  {filtering
                    ? 'No employees match your search or filter.'
                    : 'No employees yet. Add the first one.'}
                </td>
              </tr>
            )}
            {rows.map((e) => (
              <tr key={e.id}>
                <td>{e.employeeId}</td>
                <td>{e.firstName} {e.lastName}</td>
                <td>{e.email}</td>
                <td>{e.department}</td>
                <td>
                  <span className={`badge ${e.status === 'ACTIVE' ? 'active' : 'inactive'}`}>
                    {e.status === 'ACTIVE' ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="row-actions">
                  <button className="btn small" onClick={() => setFormFor(e)}>Edit</button>
                  <button
                    className="btn small danger"
                    disabled={e.status === 'INACTIVE'}
                    onClick={() => setToDeactivate(e)}
                  >
                    Deactivate
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {formFor && (
        <EmployeeForm
          employee={formFor === 'new' ? null : formFor}
          departments={departments.data ?? []}
          onClose={() => setFormFor(null)}
          onSaved={(text) => {
            setFormFor(null);
            setNotice({ type: 'success', text });
          }}
        />
      )}

      {toDeactivate && (
        <div className="overlay" onMouseDown={() => !deactivate.isPending && setToDeactivate(null)}>
          <div className="dialog small" onMouseDown={(e) => e.stopPropagation()}>
            <h2>Deactivate employee?</h2>
            <p>
              {toDeactivate.firstName} {toDeactivate.lastName} ({toDeactivate.employeeId}) will be
              marked inactive. The record is kept and can be re-activated from Edit.
            </p>
            <div className="actions">
              <button
                className="btn"
                onClick={() => setToDeactivate(null)}
                disabled={deactivate.isPending}
              >
                Cancel
              </button>
              <button
                className="btn danger-solid"
                onClick={() => deactivate.mutate(toDeactivate.id)}
                disabled={deactivate.isPending}
              >
                {deactivate.isPending ? 'Deactivating…' : 'Deactivate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
