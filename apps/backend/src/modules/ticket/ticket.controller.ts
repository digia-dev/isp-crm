import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { TicketService } from './ticket.service';
import {
  CreateTicketDto,
  UpdateTicketDto,
  EscalateTicketDto,
  ResolveTicketDto,
  AddCommentDto,
} from './dto/ticket.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { TicketPriority, TicketStatus } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('v1/tickets')
export class TicketController {
  constructor(private readonly ticketService: TicketService) {}

  /** T-061: CS Agent creates a ticket */
  @Post()
  create(@Body() dto: CreateTicketDto, @CurrentUser() user: any) {
    return this.ticketService.create(dto, user.id);
  }

  @Get()
  findAll(
    @Query('status') status?: TicketStatus,
    @Query('priority') priority?: TicketPriority,
    @Query('assigned_to_id') assignedToId?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    return this.ticketService.findAll({
      status,
      priority,
      assignedToId,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
    });
  }

  /** T-067: Manager dashboard — escalated tickets */
  @Get('escalated')
  findEscalated(
    @CurrentUser() user: any,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    return this.ticketService.findEscalated(
      user.id,
      parseInt(page, 10),
      parseInt(limit, 10),
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.ticketService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateTicketDto) {
    return this.ticketService.update(id, dto);
  }

  /** T-067: Escalation endpoint */
  @Post(':id/escalate')
  escalate(
    @Param('id') id: string,
    @Body() dto: EscalateTicketDto,
    @CurrentUser() user: any,
  ) {
    return this.ticketService.escalate(id, dto, user.id);
  }

  @Post(':id/resolve')
  resolve(@Param('id') id: string, @Body() dto: ResolveTicketDto) {
    return this.ticketService.resolve(id, dto);
  }

  @Post(':id/close')
  close(@Param('id') id: string) {
    return this.ticketService.close(id);
  }

  @Post(':id/comments')
  addComment(
    @Param('id') ticketId: string,
    @Body() dto: AddCommentDto,
    @CurrentUser() user: any,
  ) {
    return this.ticketService.addComment(ticketId, user.id, dto);
  }
}
