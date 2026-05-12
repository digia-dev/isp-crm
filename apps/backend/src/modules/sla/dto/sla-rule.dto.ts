import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { TicketPriority } from '@prisma/client';

export class CreateSlaRuleDto {
  @IsEnum(TicketPriority)
  priority: TicketPriority;

  @IsInt()
  @Min(1)
  response_time_minutes: number;

  @IsInt()
  @Min(1)
  resolution_time_minutes: number;

  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateSlaRuleDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  response_time_minutes?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  resolution_time_minutes?: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  is_active?: boolean;
}
