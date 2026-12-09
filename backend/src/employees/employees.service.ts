import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateEmployeeDto, UpdateEmployeeDto } from './employee.dto';
import { Employee } from './employee.entity';

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee) private readonly repo: Repository<Employee>,
  ) {}

  findAll(search?: string, department?: string) {
    const qb = this.repo.createQueryBuilder('e').orderBy('e.employeeId', 'ASC');

    if (search?.trim()) {
      qb.andWhere(
        `(e.firstName || ' ' || e.lastName ILIKE :q OR e.email ILIKE :q)`,
        { q: `%${search.trim()}%` },
      );
    }
    if (department) {
      qb.andWhere('e.department = :department', { department });
    }
    return qb.getMany();
  }

  async departments() {
    const rows = await this.repo
      .createQueryBuilder('e')
      .select('DISTINCT e.department', 'department')
      .orderBy('e.department', 'ASC')
      .getRawMany<{ department: string }>();
    return rows.map((r) => r.department);
  }

  async findOne(id: number) {
    const employee = await this.repo.findOneBy({ id });
    if (!employee) throw new NotFoundException('Employee not found');
    return employee;
  }

  async create(dto: CreateEmployeeDto) {
    await this.assertUnique(dto);
    return this.save(this.repo.create(dto));
  }

  async update(id: number, dto: UpdateEmployeeDto) {
    const employee = await this.findOne(id);
    await this.assertUnique(dto, id);
    return this.save(Object.assign(employee, dto));
  }

  async deactivate(id: number) {
    const employee = await this.findOne(id);
    if (employee.status === 'INACTIVE') {
      throw new BadRequestException('Employee is already inactive');
    }
    employee.status = 'INACTIVE';
    return this.repo.save(employee);
  }

  // Friendly duplicate check. The unique constraints in the database are
  // still the final guard (see save below).
  private async assertUnique(
    dto: { employeeId?: string; email?: string },
    ignoreId?: number,
  ) {
    const errors: Record<string, string> = {};

    if (dto.employeeId) {
      const found = await this.repo.findOneBy({ employeeId: dto.employeeId });
      if (found && found.id !== ignoreId) errors.employeeId = 'Employee ID already exists';
    }
    if (dto.email) {
      const found = await this.repo.findOneBy({ email: dto.email });
      if (found && found.id !== ignoreId) errors.email = 'Email already exists';
    }

    if (Object.keys(errors).length) {
      throw new ConflictException({ message: 'Duplicate values', errors });
    }
  }

  // Two requests can pass the check above at the same time, so a unique
  // violation from Postgres (code 23505) is also turned into a 409.
  private async save(employee: Employee) {
    try {
      return await this.repo.save(employee);
    } catch (err: any) {
      if (err?.code === '23505') {
        const field = String(err.constraint ?? '').includes('email')
          ? 'email'
          : 'employeeId';
        throw new ConflictException({
          message: 'Duplicate values',
          errors: { [field]: `${field === 'email' ? 'Email' : 'Employee ID'} already exists` },
        });
      }
      throw err;
    }
  }
}
