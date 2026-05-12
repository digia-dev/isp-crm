import React from 'react';
import { Table, Card, Button, Tag, Space, Typography, Breadcrumb, Progress, Statistic, Row, Col } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../services/api';
import { Link, useNavigate } from 'react-router-dom';
import { PlusOutlined, BarChartOutlined, EyeOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

export const CampaignList: React.FC = () => {
  const navigate = useNavigate();

  const { data: campaignsResp, isLoading } = useQuery({
    queryKey: ['campaigns'],
    queryFn: async () => {
      const response = await api.get('/campaigns');
      return response.data;
    },
  });

  const columns = [
    {
      title: 'Campaign Name',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: any) => (
        <Space direction="vertical" size={0}>
          <Link to={`/campaigns/${record.id}`} className="font-semibold text-blue-600">
            {text}
          </Link>
          <Text type="secondary" style={{ fontSize: '12px' }}>{record.channel}</Text>
        </Space>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors: any = {
          ACTIVE: 'green',
          DRAFT: 'blue',
          PAUSED: 'orange',
          COMPLETED: 'gray',
        };
        return <Tag color={colors[status]}>{status}</Tag>;
      },
    },
    {
      title: 'Period',
      key: 'period',
      render: (record: any) => (
        <Text style={{ fontSize: '12px' }}>
          {record.start_date ? dayjs(record.start_date).format('DD MMM YYYY') : '-'} to{' '}
          {record.end_date ? dayjs(record.end_date).format('DD MMM YYYY') : '-'}
        </Text>
      ),
    },
    {
      title: 'Leads',
      dataIndex: ['_count', 'opportunities'],
      key: 'leads',
      align: 'center' as const,
      render: (count: number) => <Tag color="cyan">{count}</Tag>,
    },
    {
      title: 'Budget Util.',
      key: 'budget',
      render: (record: any) => (
        <div style={{ width: 120 }}>
          <Progress 
            percent={record.budget > 0 ? 45 : 0} 
            size="small" 
            status={record.status === 'ACTIVE' ? 'active' : 'normal'}
            format={(percent) => <span style={{ fontSize: '10px' }}>{percent}%</span>}
          />
        </div>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: any) => (
        <Space>
          <Button icon={<EyeOutlined />} size="small" onClick={() => navigate(`/campaigns/${record.id}`)} />
          <Button icon={<BarChartOutlined />} size="small" type="primary" ghost />
        </Space>
      ),
    },
  ];

  const campaigns = campaignsResp?.data || [];
  const activeCount = campaigns.filter((c: any) => c.status === 'ACTIVE').length;
  const totalLeads = campaigns.reduce((acc: number, c: any) => acc + (c._count?.opportunities || 0), 0);

  return (
    <div className="p-6">
      <Breadcrumb className="mb-4">
        <Breadcrumb.Item><Link to="/dashboard">Dashboard</Link></Breadcrumb.Item>
        <Breadcrumb.Item>Marketing Campaigns</Breadcrumb.Item>
      </Breadcrumb>

      <div className="flex justify-between items-center mb-6">
        <div>
          <Title level={2} style={{ margin: 0 }}>Marketing Campaigns</Title>
          <Text type="secondary">Track and manage your marketing initiatives</Text>
        </div>
        <Button type="primary" icon={<PlusOutlined />} size="large">
          Create Campaign
        </Button>
      </div>

      <Row gutter={16} className="mb-6">
        <Col span={6}>
          <Card bordered={false} className="shadow-sm">
            <Statistic title="Total Campaigns" value={campaigns.length} />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false} className="shadow-sm">
            <Statistic title="Active Campaigns" value={activeCount} valueStyle={{ color: '#3f8600' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false} className="shadow-sm">
            <Statistic title="Total Leads Generated" value={totalLeads} />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false} className="shadow-sm">
            <Statistic title="Avg. Conversion Rate" value={12.5} precision={2} suffix="%" />
          </Card>
        </Col>
      </Row>

      <Card bordered={false} className="shadow-md">
        <Table 
          columns={columns} 
          dataSource={campaigns} 
          rowKey="id" 
          loading={isLoading}
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
};
