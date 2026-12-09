import { FormEvent, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from './api';
import { Employee, EmployeeInput } from './types';

const empty: EmployeeInput = {
  employeeId: '',
  firstName: '',
  lastName: '',
  email: '',
  department: '',
  dateOfJoining: '',
  status: 'ACTIVE',
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Quick checks so the user gets feedback before a round trip.
// The backend runs the same checks again and is the one that counts.
function validate(v: EmployeeInput) {
  const errors: Record<string, string> = {};
  if (!v.employeeId.trim()) errors.employeeId = 'Employee ID is required';
  if (!v.firstName.trim()) errors.firstName = 'First name is required';
  if (!v.lastName.trim()) errors.lastName = 'Last name is required';
  if (!v.email.trim()) errors.email = 'Email is required';
  else if (!EMAIL_RE.test(v.email.trim())) errors.email = 'Enter a valid email address';
  if (!v.department.trim()) errors.department = 'Department is required';
  if (!v.dateOfJoining) errors.dateOfJoining = 'Date of joining is required';
  return errors;
}

interface Props {
  employee: Employee | null; // null = adding
  departments: string[];
  onClose: () => void;
  onSaved: (message: string) => void;
}

export default function EmployeeForm({ employee, departments, onClose, onSaved }: Props) {
  const queryClient = useQueryClient();
  const [values, setValues] = useState<EmployeeInput>(
    employee
      ? {
          employeeId: employee.employeeId,
          firstName: employee.firstName,
          lastName: employee.lastName,
          email: employee.email,
          department: employee.department,
          dateOfJoining: employee.dateOfJoining,
          status: employee.status,
        }
      : empty,
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');

  const save = useMutation({
    mutationFn: (data: EmployeeInput) =>
      employee ? api.update(employee.id, data) : api.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      onSaved(employee ? 'Employee updated' : 'Employee added');
    },
    onError: (err: ApiError) => {
      setErrors(err.fields);
      setFormError(Object.keys(err.fields).length ? '' : err.message);
    },
  });

  function set<K extends keyof EmployeeInput>(key: K, value: EmployeeInput[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: '' }));
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    setFormError('');
    if (Object.keys(found).length === 0) save.mutate(values);
  }

  function field(key: keyof EmployeeInput, label: string, type = 'text') {
    return (
      <div className="field">
        <label htmlFor={key}>{label}</label>
        <input
          id={key}
          type={type}
          value={values[key]}
          onChange={(e) => set(key, e.target.value as never)}
          list={key === 'department' ? 'departments' : undefined}
          className={errors[key] ? 'invalid' : ''}
        />
        {errors[key] && <span className="error-text">{errors[key]}</span>}
      </div>
    );
  }

  return (
    <div className="overlay" onMouseDown={onClose}>
      <form
        className="dialog"
        onSubmit={submit}
        noValidate
        onMouseDown={(e) => e.stopPropagation()}
      >
        <h2>{employee ? 'Edit employee' : 'Add employee'}</h2>

        {formError && <div className="banner error">{formError}</div>}

        {field('employeeId', 'Employee ID')}
        <div className="row">
          {field('firstName', 'First name')}
          {field('lastName', 'Last name')}
        </div>
        {field('email', 'Email', 'email')}
        {field('department', 'Department')}
        <datalist id="departments">
          {departments.map((d) => (
            <option key={d} value={d} />
          ))}
        </datalist>
        <div className="row">
          {field('dateOfJoining', 'Date of joining', 'date')}
          <div className="field">
            <label htmlFor="status">Status</label>
            <select
              id="status"
              value={values.status}
              onChange={(e) => set('status', e.target.value as EmployeeInput['status'])}
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>

        <div className="actions">
          <button type="button" className="btn" onClick={onClose} disabled={save.isPending}>
            Cancel
          </button>
          <button type="submit" className="btn primary" disabled={save.isPending}>
            {save.isPending ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  );
}
