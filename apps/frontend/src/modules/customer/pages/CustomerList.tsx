import { useState } from 'react';
import { Table, Input, Select, Tag, Space, Typography, Card, Breadcrumb, Button } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { SearchOutlined, UserOutlined, ShopOutlined, EyeOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../../services/api';
import type { Customer, CustomerListResponse, CustomerStatus } from '../../../types/customer';
import dayjs from 'dayjs';

const { Title } = Typography;
const { Option } = Select;

export const CustomerList = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(20);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<string | undefined>(undefined);

  const { data, isLoading } = useQuery<CustomerListResponse>({
    queryKey: ['customers', page, perPage, search, status],
    queryFn: async () => {
      const response = await api.get('/customers', {
        params: {
          page,
          per_page: perPage,
          search: search || undefined,
          status: status || undefined,
        },
      });
      return response.data;
    },
  });

  const columns: ColumnsType<Customer> = [
    {
      title: 'Customer No',
      dataIndex: 'customer_number',
      key: 'customer_number',
      render: (text, record) => <Link to={`/customers/${record.id}`} className="font-medium text-blue-600">{text}</Link>,
    },
    {
      title: 'Name',
      key: 'name',
      render: (_, record) => (
        <Space>
          {record.customer_type === 'B2B' ? <ShopOutlined /> : <UserOutlined />}
          <Link to={`/customers/${record.id}`} className="text-gray-800 hover:text-blue-600 font-medium">
            {record.company_name || record.individual_name}
          </Link>
        </Space>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'customer_type',
      key: 'customer_type',
      render: (type) => (
        <Tag color={type === 'B2B' ? 'purple' : 'cyan'}>
          {type}
        </Tag>
      ),
    },
    {
      title: 'Email/Phone',
      key: 'contact',
      render: (_, record) => (
        <div className="text-xs">
          <div>{record.email}</div>
          <div className="text-gray-400">{record.phone}</div>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: CustomerStatus) => {
        let color = 'default';
        if (status === 'ACTIVE') color = 'success';
        if (status === 'PROSPECT') color = 'processing';
        if (status === 'SUSPENDED') color = 'warning';
        if (status === 'CHURN') color = 'error';
        return <Tag color={color}>{status}</Tag>;
      },
    },
    {
      title: 'Sales PIC',
      dataIndex: ['assigned_sales', 'full_name'],
      key: 'sales',
      render: (text) => text || '-',
    },
    {
      title: 'Created At',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date) => dayjs(date).format('DD MMM YYYY'),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button 
          type="text" 
          icon={<EyeOutlined />} 
          onClick={() => navigate(`/customers/${record.id}`)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <Breadcrumb
        items={[
          { title: 'Dashboard' },
          { title: 'Customers' },
        ]}
      />
      
      <div className="flex justify-between items-center">
        <Title level={2} style={{ margin: 0 }}>Customers</Title>
      </div>

      <Card>
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <Input
            placeholder="Search name, email, or number..."
            prefix={<SearchOutlined className="text-gray-400" />}
            className="md:w-1/3"
            allowClear
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <Select
            placeholder="Filter by Status"
            className="md:w-48"
            allowClear
            onChange={(val) => {
              setStatus(val);
              setPage(1);
            }}
          >
            <Option value="PROSPECT">Prospect</Option>
            <Option value="ACTIVE">Active</Option>
            <Option value="SUSPENDED">Suspended</Option>
            <Option value="CHURN">Churn</Option>
          </Select>
        </div>

        <Table
          columns={columns}
          dataSource={data?.data || []}
          rowKey="id"
          loading={isLoading}
          pagination={{
            current: page,
            pageSize: perPage,
            total: data?.meta?.total || 0,
            showSizeChanger: true,
            onChange: (p, s) => {
              setPage(p);
              setPerPage(s);
            },
          }}
          className="ant-table-striped"
        />
      </Card>
    </div>
  );
};
