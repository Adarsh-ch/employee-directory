import { BadRequestException, ConflictException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateEmployeeDto } from './employee.dto';
import { Employee } from './employee.entity';
import { EmployeesService } from './employees.service';

const valid = {
  employeeId: 'EMP100',
  firstName: 'Test',
  lastName: 'User',
  email: 'Test.User@Example.com ',
  department: 'Engineering',
  dateOfJoining: '2025-04-15',
  status: 'ACTIVE',
};

async function errorsFor(overrides: Record<string, unknown>) {
  const dto = plainToInstance(CreateEmployeeDto, { ...valid, ...overrides });
  const errors = await validate(dto);
  return errors.map((e) => e.property);
}

describe('CreateEmployeeDto validation', () => {
  it('accepts a valid employee', async () => {
    expect(await errorsFor({})).toEqual([]);
  });

  it('trims and lowercases the email', () => {
    const dto = plainToInstance(CreateEmployeeDto, valid);
    expect(dto.email).toBe('test.user@example.com');
  });

  it('rejects missing required fields', async () => {
    const errors = await errorsFor({ firstName: '', lastName: '  ', department: '' });
    expect(errors).toEqual(expect.arrayContaining(['firstName', 'lastName', 'department']));
  });

  it('rejects a bad email', async () => {
    expect(await errorsFor({ email: 'not-an-email' })).toContain('email');
  });

  it('rejects impossible dates', async () => {
    expect(await errorsFor({ dateOfJoining: '2025-02-30' })).toContain('dateOfJoining');
    expect(await errorsFor({ dateOfJoining: '15/04/2025' })).toContain('dateOfJoining');
  });

  it('rejects an unknown status', async () => {
    expect(await errorsFor({ status: 'PENDING' })).toContain('status');
  });
});

describe('EmployeesService', () => {
  const existing = { id: 1, employeeId: 'EMP001', email: 'a@example.com', status: 'ACTIVE' } as Employee;

  function makeService(rows: Employee[]) {
    const repo: any = {
      findOneBy: jest.fn(async (where: Partial<Employee>) =>
        rows.find((r) => Object.entries(where).every(([k, v]) => (r as any)[k] === v)) ?? null,
      ),
      create: jest.fn((x) => x),
      save: jest.fn(async (x) => x),
    };
    return { service: new EmployeesService(repo), repo };
  }

  it('rejects a duplicate employee ID and email on create', async () => {
    const { service, repo } = makeService([existing]);
    const promise = service.create({ ...valid, employeeId: 'EMP001', email: 'a@example.com' } as any);
    await expect(promise).rejects.toBeInstanceOf(ConflictException);
    await promise.catch((e) =>
      expect(e.getResponse().errors).toEqual({
        employeeId: 'Employee ID already exists',
        email: 'Email already exists',
      }),
    );
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('lets an employee keep their own email on update', async () => {
    const { service } = makeService([existing]);
    await expect(service.update(1, { email: 'a@example.com' })).resolves.toBeDefined();
  });

  it('turns a database unique violation into a 409', async () => {
    const { service, repo } = makeService([]);
    repo.save.mockRejectedValue({ code: '23505', constraint: 'employees_email_key' });
    await expect(service.create(valid as any)).rejects.toBeInstanceOf(ConflictException);
  });

  it('deactivates an active employee and keeps the record', async () => {
    const { service, repo } = makeService([{ ...existing }]);
    const result = await service.deactivate(1);
    expect(result.status).toBe('INACTIVE');
    expect(repo.save).toHaveBeenCalledTimes(1);
  });

  it('refuses to deactivate someone already inactive', async () => {
    const { service } = makeService([{ ...existing, status: 'INACTIVE' }]);
    await expect(service.deactivate(1)).rejects.toBeInstanceOf(BadRequestException);
  });
});
