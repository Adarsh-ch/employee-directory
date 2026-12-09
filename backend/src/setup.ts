import {
  BadRequestException,
  INestApplication,
  ValidationError,
  ValidationPipe,
} from '@nestjs/common';

// Turns class-validator output into { message, errors: { field: "text" } }
// so the frontend can show each message next to the right input.
function toFieldErrors(errors: ValidationError[]) {
  const fields: Record<string, string> = {};
  for (const e of errors) {
    const first = Object.values(e.constraints ?? {})[0];
    if (first) fields[e.property] = first;
  }
  return new BadRequestException({ message: 'Validation failed', errors: fields });
}

export function setupApp(app: INestApplication) {
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory: toFieldErrors,
    }),
  );
}
