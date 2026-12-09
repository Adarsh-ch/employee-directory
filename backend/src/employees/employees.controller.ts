import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CreateEmployeeDto, UpdateEmployeeDto } from './employee.dto';
import { EmployeesService } from './employees.service';

@Controller('employees')
export class EmployeesController {
  constructor(private readonly employees: EmployeesService) {}

  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('department') department?: string,
  ) {
    return this.employees.findAll(search, department);
  }

  // declared before :id so "departments" isn't read as an id
  @Get('departments')
  departments() {
    return this.employees.departments();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.employees.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateEmployeeDto) {
    return this.employees.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEmployeeDto) {
    return this.employees.update(id, dto);
  }

  @Patch(':id/deactivate')
  @HttpCode(200)
  deactivate(@Param('id', ParseIntPipe) id: number) {
    return this.employees.deactivate(id);
  }
}
