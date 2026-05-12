
import { useAuthStore } from '../store/auth.store';
import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import { Table, Tag } from 'antd';

export const Dashboard: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-2xl font-bold mb-4">Dashboard</h2>
        <p className="text-gray-600">
          Welcome to your ISP-CRM Dashboard, {user?.full_name}!
        </p>
      </div>

      {(user?.role === 'Admin' || user?.role === 'Manager' || true) && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-xl font-bold mb-4 text-red-600">Escalated Tickets</h3>
          <EscalatedTickets />
        </div>
      )}
    </div>
  );
};

const EscalatedTickets: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['escalated-tickets'],
    queryFn: async () => {
      const res = await api.get('/tickets/escalated');
      return res.data;
    },
  });

  const columns = [
    { title: 'Ticket #', dataIndex: 'ticket_number', key: 'ticket_number' },
    { title: 'Subject', dataIndex: 'subject', key: 'subject' },
    { title: 'Customer', key: 'customer', render: (_: any, r: any) => r.customer?.company_name || r.customer?.individual_name },
    { title: 'Priority', dataIndex: 'priority', key: 'priority', render: (p: string) => <Tag color={p === 'CRITICAL' ? 'magenta' : 'red'}>{p}</Tag> },
    { title: 'Escalation Reason', dataIndex: 'escalation_reason', key: 'escalation_reason' },
  ];

  return (
    <Table 
      dataSource={data?.items || []} 
      columns={columns} 
      rowKey="id" 
      loading={isLoading} 
      pagination={false} 
      size="small"
    />
  );
};

