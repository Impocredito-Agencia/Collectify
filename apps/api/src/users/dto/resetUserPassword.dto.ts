import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class ResetUserPasswordDto {
  // Named newPassword (not password) so AuditLogInterceptor's
  // REDACTED_FIELDS already keeps it out of the audit trail.
  @ApiProperty({
    description:
      'Temporary password the admin hands to the employee. Minimum 8 characters.',
  })
  @IsString()
  @MinLength(8)
  newPassword!: string;
}
