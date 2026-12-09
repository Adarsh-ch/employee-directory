INSERT INTO employees (employee_id, first_name, last_name, email, department, date_of_joining, status) VALUES
  ('EMP001', 'Aarav',  'Sharma', 'aarav.sharma@example.com', 'Engineering', '2025-04-15', 'ACTIVE'),
  ('EMP002', 'Priya',  'Nair',   'priya.nair@example.com',   'Engineering', '2024-09-02', 'ACTIVE'),
  ('EMP003', 'Rohan',  'Mehta',  'rohan.mehta@example.com',  'Engineering', '2023-01-10', 'INACTIVE'),
  ('EMP004', 'Sneha',  'Iyer',   'sneha.iyer@example.com',   'Human Resources', '2022-06-20', 'ACTIVE'),
  ('EMP005', 'Vikram', 'Singh',  'vikram.singh@example.com', 'Human Resources', '2021-11-08', 'INACTIVE'),
  ('EMP006', 'Ananya', 'Das',    'ananya.das@example.com',   'Finance',     '2024-02-12', 'ACTIVE'),
  ('EMP007', 'Karan',  'Verma',  'karan.verma@example.com',  'Finance',     '2020-08-25', 'ACTIVE'),
  ('EMP008', 'Meera',  'Joshi',  'meera.joshi@example.com',  'Sales',       '2025-01-06', 'ACTIVE'),
  ('EMP009', 'Arjun',  'Rao',    'arjun.rao@example.com',    'Sales',       '2023-07-17', 'INACTIVE'),
  ('EMP010', 'Neha',   'Kapoor', 'neha.kapoor@example.com',  'Sales',       '2022-03-03', 'ACTIVE')
ON CONFLICT DO NOTHING;
