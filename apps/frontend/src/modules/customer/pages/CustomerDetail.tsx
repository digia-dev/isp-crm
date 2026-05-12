import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Tabs, 
  Card, 
  Descriptions, 
  Tag, 
  Button, 
  Typography, 
  Breadcrumb, 
  Space, 
  Spin, 
  Result,
  Form,
  Input,
  Select,
  message,
  Divider,
  Empty
} from 'antd';
import { 
  ArrowLeftOutlined, 
  EditOutlined, 
  SaveOutlined, 
  CloseOutlined,
  UserOutlined,
  TeamOutlined,
  FileTextOutlined,
  HistoryOutlined
} from '@ant-design/icons';
import { useState } from 'react';
import { api } from '../../../services/api';
import type { Customer, CustomerStatus } from '../../../types/customer';
import { ContactList } from '../components/ContactList';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

export const CustomerDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [form] = Form.useForm();

  const { data: customer, isLoading, error } = useQuery<Customer>({
    queryKey: ['customer', id],
    queryFn: async () => {
      const response = await api.get(`/customers/${id}`);
      return response.data.data;
    },
    enabled: !!id,
  });

  const updateMutation = useMutation({
    mutationFn: (values: any) => api.patch(`/customers/${id}`, values),
    onSuccess: () => {
      message.success('Customer updated successfully');
      queryClient.invalidateQueries({ queryKey: ['customer', id] });
      setIsEditing(false);
    },
    onError: (err: any) => {
      message.error(err.response?.data?.message || 'Update failed');
    },
  });

  if (isLoading) return <div className="flex justify-center p-12"><Spin size="large" /></div>;
  if (error || !customer) return <Result status="404" title="Customer not found" subTitle="The customer you are looking for does not exist." extra={<Button onClick={() => navigate('/customers')}>Back to List</Button>} />;

  const handleUpdate = (values: any) => {
    updateMutation.mutate(values);
  };

  const statusColor = (status: CustomerStatus) => {
    if (status === 'ACTIVE') return 'success';
    if (status === 'PROSPECT') return 'processing';
    if (status === 'SUSPENDED') return 'warning';
    if (status === 'CHURN') return 'error';
    return 'default';
  };

  const items = [
    {
      key: 'profile',
      label: (
        <span>
          <UserOutlined />
          Profile
        </span>
      ),
      children: (
        <Card>
          <div className="flex justify-between items-center mb-6">
            <Title level={4} style={{ margin: 0 }}>General Information</Title>
            {!isEditing ? (
              <Button icon={<EditOutlined />} onClick={() => {
                form.setFieldsValue(customer);
                setIsEditing(true);
              }}>Edit Profile</Button>
            ) : (
              <Space>
                <Button icon={<CloseOutlined />} onClick={() => setIsEditing(false)}>Cancel</Button>
                <Button type="primary" icon={<SaveOutlined />} onClick={() => form.submit()} loading={updateMutation.isPending}>Save Changes</Button>
              </Space>
            )}
          </div>

          {isEditing ? (
            <Form form={form} layout="vertical" onFinish={handleUpdate} initialValues={customer}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
                <Form.Item name="customer_type" label="Customer Type" rules={[{ required: true }]}>
                  <Select disabled>
                    <Select.Option value="B2B">Business (B2B)</Select.Option>
                    <Select.Option value="B2C">Individual (B2C)</Select.Option>
                  </Select>
                </Form.Item>
                <Form.Item name="status" label="Status" rules={[{ required: true }]}>
                  <Select>
                    <Select.Option value="PROSPECT">Prospect</Select.Option>
                    <Select.Option value="ACTIVE">Active</Select.Option>
                    <Select.Option value="SUSPENDED">Suspended</Select.Option>
                    <Select.Option value="CHURN">Churn</Select.Option>
                  </Select>
                </Form.Item>
                {customer.customer_type === 'B2B' ? (
                  <Form.Item name="company_name" label="Company Name" rules={[{ required: true }]}>
                    <Input />
                  </Form.Item>
                ) : (
                  <Form.Item name="individual_name" label="Individual Name" rules={[{ required: true }]}>
                    <Input />
                  </Form.Item>
                )}
                <Form.Item name="email" label="Email Address" rules={[{ required: true, type: 'email' }]}>
                  <Input />
                </Form.Item>
                <Form.Item name="phone" label="Phone Number" rules={[{ required: true }]}>
                  <Input />
                </Form.Item>
                <Form.Item name="npwp" label="NPWP">
                  <Input />
                </Form.Item>
                <Form.Item name="ktp_number" label="KTP Number">
                  <Input />
                </Form.Item>
              </div>

              <Divider orientation="left">Address & Location</Divider>
              <Form.Item name="address" label="Detailed Address" rules={[{ required: true }]}>
                <Input.TextArea rows={3} />
              </Form.Item>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Form.Item name="province" label="Province" rules={[{ required: true }]}>
                  <Input />
                </Form.Item>
                <Form.Item name="city" label="City" rules={[{ required: true }]}>
                  <Input />
                </Form.Item>
                <Form.Item name="district" label="District" rules={[{ required: true }]}>
                  <Input />
                </Form.Item>
                <Form.Item name="village" label="Village" rules={[{ required: true }]}>
                  <Input />
                </Form.Item>
              </div>
            </Form>
          ) : (
            <Descriptions bordered column={{ xxl: 2, xl: 2, lg: 2, md: 1, sm: 1, xs: 1 }}>
              <Descriptions.Item label="Customer Number">{customer.customer_number}</Descriptions.Item>
              <Descriptions.Item label="Status"><Tag color={statusColor(customer.status)}>{customer.status}</Tag></Descriptions.Item>
              <Descriptions.Item label="Type">{customer.customer_type}</Descriptions.Item>
              <Descriptions.Item label="Name">{customer.company_name || customer.individual_name}</Descriptions.Item>
              <Descriptions.Item label="Email">{customer.email}</Descriptions.Item>
              <Descriptions.Item label="Phone">{customer.phone}</Descriptions.Item>
              <Descriptions.Item label="NPWP">{customer.npwp || '-'}</Descriptions.Item>
              <Descriptions.Item label="KTP">{customer.ktp_number || '-'}</Descriptions.Item>
              <Descriptions.Item label="Address" span={2}>{customer.address}</Descriptions.Item>
              <Descriptions.Item label="Hierarchy">{`${customer.village}, ${customer.district}, ${customer.city}, ${customer.province}`}</Descriptions.Item>
              <Descriptions.Item label="Created At">{dayjs(customer.created_at).format('DD MMMM YYYY HH:mm')}</Descriptions.Item>
              <Descriptions.Item label="Last Update">{dayjs(customer.updated_at).format('DD MMMM YYYY HH:mm')}</Descriptions.Item>
            </Descriptions>
          )}
        </Card>
      ),
    },
    {
      key: 'contacts',
      label: (
        <span>
          <TeamOutlined />
          Contacts
        </span>
      ),
      children: (
        <Card title="Contact Persons">
          <ContactList customerId={id!} />
        </Card>
      ),
    },
    {
      key: 'documents',
      label: (
        <span>
          <FileTextOutlined />
          Documents
        </span>
      ),
      children: (
        <Card title="Customer Documents">
          <Empty description="Document management coming soon" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        </Card>
      ),
    },
    {
      key: 'activity',
      label: (
        <span>
          <HistoryOutlined />
          Activity Log
        </span>
      ),
      children: (
        <Card title="Activity Timeline">
          <Empty description="Activity history coming soon" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        </Card>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <Breadcrumb
        items={[
          { title: 'Dashboard' },
          { title: <a onClick={() => navigate('/customers')}>Customers</a> },
          { title: customer.customer_number },
        ]}
      />

      <div className="flex items-center gap-4">
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/customers')} />
        <div>
          <Title level={2} style={{ margin: 0 }}>
            {customer.company_name || customer.individual_name}
          </Title>
          <Text type="secondary">{customer.customer_number} • {customer.customer_type}</Text>
        </div>
      </div>

      <Tabs defaultActiveKey="profile" items={items} />
    </div>
  );
};
