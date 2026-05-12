import React from 'react';
import { Card, Row, Col, Statistic, Typography, Breadcrumb, Tag, Descriptions, Table, Empty, Space, Button } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../services/api';
import { useParams, Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Cell, PieChart, Pie } from 'recharts';
import { EditOutlined, DownloadOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

export const CampaignDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const { data: campaignResp, isLoading } = useQuery({
    queryKey: ['campaign', id],
    queryFn: async () => {
      const response = await api.get(`/campaigns/${id}`);
      return response.data;
    },
  });

  if (isLoading) return <div className="p-10 text-center">Loading campaign details...</div>;
  if (!campaignResp?.data) return <div className="p-10 text-center"><Empty description="Campaign not found" /></div>;

  const campaign = campaignResp.data;

  // Mock data for charts
  const performanceData = [
    { name: 'Week 1', leads: 4, conversion: 1 },
    { name: 'Week 2', leads: 7, conversion: 2 },
    { name: 'Week 3', leads: 12, conversion: 4 },
    { name: 'Week 4', leads: 10, conversion: 3 },
  ];

  const channelData = [
    { name: 'Email', value: 400 },
    { name: 'WhatsApp', value: 300 },
    { name: 'Direct', value: 200 },
  ];

  const opportunityColumns = [
    { title: 'Opportunity #', dataIndex: 'opportunity_number', key: 'number' },
    { title: 'Customer', dataIndex: ['customer', 'company_name'], key: 'customer' },
    { title: 'Stage', dataIndex: 'stage', key: 'stage', render: (s: string) => <Tag>{s}</Tag> },
    { title: 'Value', dataIndex: 'estimated_value', key: 'value', render: (v: number) => `Rp ${Number(v).toLocaleString()}` },
    { title: 'Created', dataIndex: 'created_at', key: 'created', render: (d: string) => dayjs(d).format('DD/MM/YY') },
  ];

  return (
    <div className="p-6">
      <Breadcrumb className="mb-4">
        <Breadcrumb.Item><Link to="/dashboard">Dashboard</Link></Breadcrumb.Item>
        <Breadcrumb.Item><Link to="/campaigns">Campaigns</Link></Breadcrumb.Item>
        <Breadcrumb.Item>{campaign.name}</Breadcrumb.Item>
      </Breadcrumb>

      <div className="flex justify-between items-center mb-6">
        <Space size="large">
          <Link to="/campaigns"><Button icon={<ArrowLeftOutlined />} /></Link>
          <div>
            <Title level={2} style={{ margin: 0 }}>{campaign.name}</Title>
            <Space>
              <Tag color="blue">{campaign.channel}</Tag>
              <Tag color={campaign.status === 'ACTIVE' ? 'green' : 'gray'}>{campaign.status}</Tag>
            </Space>
          </div>
        </Space>
        <Space>
          <Button icon={<DownloadOutlined />}>Export Report</Button>
          <Button type="primary" icon={<EditOutlined />}>Edit Campaign</Button>
        </Space>
      </div>

      <Row gutter={[16, 16]}>
        <Col span={16}>
          <Card title="Performance Overview" className="shadow-sm mb-4">
            <div style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="leads" fill="#1890ff" radius={[4, 4, 0, 0]} name="Leads Generated" />
                  <Bar dataKey="conversion" fill="#52c41a" radius={[4, 4, 0, 0]} name="Conversions" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card title="Associated Opportunities" className="shadow-sm">
            <Table 
              dataSource={campaign.opportunities || []} 
              columns={opportunityColumns} 
              rowKey="id" 
              pagination={{ pageSize: 5 }}
            />
          </Card>
        </Col>

        <Col span={8}>
          <Card title="Campaign Info" className="shadow-sm mb-4">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Objective">{campaign.objective || 'No objective defined'}</Descriptions.Item>
              <Descriptions.Item label="Start Date">{campaign.start_date ? dayjs(campaign.start_date).format('DD MMM YYYY') : '-'}</Descriptions.Item>
              <Descriptions.Item label="End Date">{campaign.end_date ? dayjs(campaign.end_date).format('DD MMM YYYY') : '-'}</Descriptions.Item>
              <Descriptions.Item label="Budget">Rp {Number(campaign.budget).toLocaleString()}</Descriptions.Item>
              <Descriptions.Item label="Created By">{campaign.created_by?.full_name}</Descriptions.Item>
            </Descriptions>
          </Card>

          <Card title="Status Summary" className="shadow-sm">
            <Row gutter={16}>
              <Col span={12}>
                <Statistic title="Total Leads" value={campaign.opportunities?.length || 0} />
              </Col>
              <Col span={12}>
                <Statistic title="Conversion" value={campaign.opportunities?.filter((o: any) => o.stage === 'SUBSCRIBED').length || 0} />
              </Col>
            </Row>
            <div style={{ height: 200, marginTop: 20 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[{ name: 'Active', value: 70 }, { name: 'Churn', value: 30 }]}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    <Cell fill="#1890ff" />
                    <Cell fill="#f0f0f0" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};
