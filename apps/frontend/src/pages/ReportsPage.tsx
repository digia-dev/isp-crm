import React from 'react';
import { Row, Col, Card, Statistic, Button, Space, Typography, Table, Tag } from 'antd';
import { DownloadOutlined, ReloadOutlined, ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { reportService } from '../services/report.service';

const { Title, Text } = Typography;

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

export const ReportsPage: React.FC = () => {
  const { data: kpi, isLoading: kpiLoading, refetch: refetchKpi } = useQuery({
    queryKey: ['report-kpi'],
    queryFn: reportService.getKpiSummary,
  });

  const { data: salesData, isLoading: salesLoading } = useQuery({
    queryKey: ['report-sales'],
    queryFn: reportService.getSalesData,
  });

  const { data: helpdeskData, isLoading: helpdeskLoading } = useQuery({
    queryKey: ['report-helpdesk'],
    queryFn: reportService.getHelpdeskData,
  });

  const handleExportCsv = async () => {
    await reportService.exportSalesCsv();
  };

  return (
    <div style={{ padding: '24px' }}>
      <Row gutter={[16, 24]} align="middle" justify="space-between" style={{ marginBottom: '24px' }}>
        <Col>
          <Title level={2}>Reporting & Analytics</Title>
          <Text type="secondary">Real-time business intelligence and automated management insights</Text>
        </Col>
        <Col>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={() => refetchKpi()}>Refresh</Button>
            <Button type="primary" icon={<DownloadOutlined />} onClick={handleExportCsv}>
              Export Sales CSV
            </Button>
          </Space>
        </Col>
      </Row>

      {/* KPI Overview */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card loading={kpiLoading}>
            <Statistic
              title="Total Active Customers"
              value={kpi?.active_customers}
              prefix={<ArrowUpOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={kpiLoading}>
            <Statistic
              title="Leads Conversion Rate"
              value={kpi?.conversion_rate}
              precision={2}
              suffix="%"
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={kpiLoading}>
            <Statistic
              title="SLA Compliance Rate"
              value={helpdeskData?.compliance_rate}
              precision={2}
              suffix="%"
              valueStyle={{ color: helpdeskData?.compliance_rate > 80 ? '#3f8600' : '#cf1322' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={kpiLoading}>
            <Statistic
              title="Open Support Tickets"
              value={kpi?.open_tickets}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
        {/* Sales Pipeline Chart */}
        <Col xs={24} lg={16}>
          <Card title="Sales Pipeline Stage Distribution" loading={salesLoading}>
            <div style={{ height: 350 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="stage" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#1890ff" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>

        {/* SLA Breakdown Pie Chart */}
        <Col xs={24} lg={8}>
          <Card title="Tickets by Priority" loading={helpdeskLoading}>
            <div style={{ height: 350 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={helpdeskData?.priority_breakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="count"
                    nameKey="priority"
                    label
                  >
                    {helpdeskData?.priority_breakdown?.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
        <Col span={24}>
          <Card title="Recent SLA Performance Details">
            <Table 
              dataSource={[]} // This would ideally be a list of recent closed tickets and their SLA status
              columns={[
                { title: 'Ticket #', dataKey: 'number', key: 'number' },
                { title: 'Subject', dataKey: 'subject', key: 'subject' },
                { title: 'Customer', dataKey: 'customer', key: 'customer' },
                { title: 'Priority', dataKey: 'priority', key: 'priority' },
                { title: 'Resolution Time', dataKey: 'duration', key: 'duration' },
                { 
                  title: 'Status', 
                  dataKey: 'status', 
                  key: 'status',
                  render: (val) => <Tag color="green">COMPLIANT</Tag> 
                },
              ]}
              pagination={{ pageSize: 5 }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};
