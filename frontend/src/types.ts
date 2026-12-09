export type Status = 'ACTIVE' | 'INACTIVE';

export interface Employee {
  id: number;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  dateOfJoining: string;
  status: Status;
}

export type EmployeeInput = Omit<Employee, 'id'>;
