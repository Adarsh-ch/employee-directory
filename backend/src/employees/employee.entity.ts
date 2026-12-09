import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type EmployeeStatus = 'ACTIVE' | 'INACTIVE';

@Entity('employees')
export class Employee {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'employee_id', unique: true })
  employeeId: string;

  @Column({ name: 'first_name' })
  firstName: string;

  @Column({ name: 'last_name' })
  lastName: string;

  @Column({ unique: true })
  email: string;

  @Column()
  department: string;

  @Column({ name: 'date_of_joining', type: 'date' })
  dateOfJoining: string;

  @Column({ type: 'varchar', default: 'ACTIVE' })
  status: EmployeeStatus;
}
