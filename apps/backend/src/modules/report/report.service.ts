import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class ReportService {
  constructor(private prisma: PrismaService) {}

  async getKpiSummary() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalCustomers,
      activeCustomers,
      newLeadsThisMonth,
      openTickets,
      pendingWorkOrders,
      conversionRate,
    ] = await Promise.all([
      this.prisma.customer.count(),
      this.prisma.customer.count({ where: { status: 'ACTIVE' } }),
      this.prisma.opportunity.count({
        where: {
          created_at: { gte: startOfMonth },
          stage: 'NEW',
        },
      }),
      this.prisma.ticket.count({
        where: { status: { in: ['OPEN', 'IN_PROGRESS', 'ESCALATED'] } },
      }),
      this.prisma.workOrder.count({
        where: { status: { in: ['ASSIGNED', 'IN_PROGRESS', 'RESCHEDULED'] } },
      }),
      this.calculateConversionRate(),
    ]);

    return {
      total_customers: totalCustomers,
      active_customers: activeCustomers,
      new_leads_month: newLeadsThisMonth,
      open_tickets: openTickets,
      pending_work_orders: pendingWorkOrders,
      conversion_rate: conversionRate,
    };
  }

  async getSalesPipelineData() {
    const stages = [
      'NEW',
      'QUALIFYING',
      'PRESALES',
      'QUOTED',
      'CONFIRMED',
      'SUBSCRIBED',
      'LOST',
    ];

    const counts = await this.prisma.opportunity.groupBy({
      by: ['stage'],
      _count: { _all: true },
    });

    const data = stages.map((stage) => {
      const found = counts.find((c) => c.stage === stage);
      return {
        stage,
        count: found ? found._count._all : 0,
      };
    });

    return data;
  }

  async getHelpdeskSlaCompliance() {
    const totalTickets = await this.prisma.ticket.count({
      where: { status: 'CLOSED' },
    });

    const compliantTickets = await this.prisma.ticket.count({
      where: {
        status: 'CLOSED',
        resolution_breached: false,
      },
    });

    const complianceRate =
      totalTickets > 0 ? (compliantTickets / totalTickets) * 100 : 100;

    const ticketsByPriority = await this.prisma.ticket.groupBy({
      by: ['priority'],
      _count: { _all: true },
    });

    return {
      compliance_rate: complianceRate,
      total_closed_tickets: totalTickets,
      compliant_tickets: compliantTickets,
      priority_breakdown: ticketsByPriority.map((p) => ({
        priority: p.priority,
        count: p._count._all,
      })),
    };
  }

  async getOperationalMetrics() {
    const woStatus = await this.prisma.workOrder.groupBy({
      by: ['status'],
      _count: { _all: true },
    });

    const bastStatus = await this.prisma.bast.groupBy({
      by: ['status'],
      _count: { _all: true },
    });

    return {
      work_orders: woStatus.map((s) => ({ status: s.status, count: s._count._all })),
      basts: bastStatus.map((s) => ({ status: s.status, count: s._count._all })),
    };
  }

  private async calculateConversionRate() {
    const totalLeads = await this.prisma.opportunity.count();
    const subscribedLeads = await this.prisma.opportunity.count({
      where: { stage: 'SUBSCRIBED' },
    });

    return totalLeads > 0 ? (subscribedLeads / totalLeads) * 100 : 0;
  }
}
