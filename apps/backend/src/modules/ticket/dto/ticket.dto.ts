import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { TicketCategory, TicketPriority } from '@prisma/client';

export class CreateTicketDto {
  @IsUUID()
  customer_id: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  subject: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsOptional()
  @IsEnum(TicketCategory)
  category?: TicketCategory;

  @IsOptional()
  @IsEnum(TicketPriority)
  priority?: TicketPriority;

  @IsOptional()
  @IsUUID()
  assigned_to_id?: string;
}

export class UpdateTicketDto {
  @IsOptional()
  @IsString()
  @MaxLength(300)
  subject?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(TicketCategory)
  category?: TicketCategory;

  @IsOptional()
  @IsEnum(TicketPriority)
  priority?: TicketPriority;

  @IsOptional()
  @IsUUID()
  assigned_to_id?: string;
}

export class EscalateTicketDto {
  @IsUUID()
  escalated_to_id: string;

  @IsString()
  @IsNotEmpty()
  reason: string;
}

export class ResolveTicketDto {
  @IsString()
  @IsNotEmpty()
  resolution_notes: string;
}

export class AddCommentDto {
  @IsString()
  @IsNotEmpty()
  content: string;

  @IsOptional()
  is_internal?: boolean;
}
