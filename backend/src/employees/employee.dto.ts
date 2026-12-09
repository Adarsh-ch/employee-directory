import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  Matches,
  MaxLength,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateEmployeeDto {
  @Transform(trim)
  @IsNotEmpty({ message: 'Employee ID is required' })
  @Matches(/^[A-Za-z0-9-]*$/, {
    message: 'Employee ID can only contain letters, numbers and hyphens',
  })
  @MaxLength(20, { message: 'Employee ID must be at most 20 characters' })
  employeeId: string;

  @Transform(trim)
  @IsNotEmpty({ message: 'First name is required' })
  @MaxLength(100)
  firstName: string;

  @Transform(trim)
  @IsNotEmpty({ message: 'Last name is required' })
  @MaxLength(100)
  lastName: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsNotEmpty({ message: 'Email is required' })
  @IsEmail({}, { message: 'Enter a valid email address' })
  @MaxLength(255)
  email: string;

  @Transform(trim)
  @IsNotEmpty({ message: 'Department is required' })
  @MaxLength(100)
  department: string;

  @IsNotEmpty({ message: 'Date of joining is required' })
  @IsISO8601({ strict: true, strictSeparator: true }, { message: 'Enter a valid date (YYYY-MM-DD)' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Enter a valid date (YYYY-MM-DD)' })
  dateOfJoining: string;

  @IsNotEmpty({ message: 'Status is required' })
  @IsIn(['ACTIVE', 'INACTIVE'], { message: 'Status must be ACTIVE or INACTIVE' })
  status: 'ACTIVE' | 'INACTIVE';
}

// Same rules, every field optional.
export class UpdateEmployeeDto {
  @IsOptional()
  @Transform(trim)
  @IsNotEmpty({ message: 'Employee ID is required' })
  @Matches(/^[A-Za-z0-9-]*$/, {
    message: 'Employee ID can only contain letters, numbers and hyphens',
  })
  @MaxLength(20, { message: 'Employee ID must be at most 20 characters' })
  employeeId?: string;

  @IsOptional()
  @Transform(trim)
  @IsNotEmpty({ message: 'First name is required' })
  @MaxLength(100)
  firstName?: string;

  @IsOptional()
  @Transform(trim)
  @IsNotEmpty({ message: 'Last name is required' })
  @MaxLength(100)
  lastName?: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsNotEmpty({ message: 'Email is required' })
  @IsEmail({}, { message: 'Enter a valid email address' })
  @MaxLength(255)
  email?: string;

  @IsOptional()
  @Transform(trim)
  @IsNotEmpty({ message: 'Department is required' })
  @MaxLength(100)
  department?: string;

  @IsOptional()
  @IsISO8601({ strict: true, strictSeparator: true }, { message: 'Enter a valid date (YYYY-MM-DD)' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Enter a valid date (YYYY-MM-DD)' })
  dateOfJoining?: string;

  @IsOptional()
  @IsIn(['ACTIVE', 'INACTIVE'], { message: 'Status must be ACTIVE or INACTIVE' })
  status?: 'ACTIVE' | 'INACTIVE';
}
