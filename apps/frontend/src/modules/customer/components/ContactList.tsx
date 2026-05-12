import { Table, Tag, Button, Space, Modal, Form, Input, Select, Switch, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, WhatsAppOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../services/api';
import type { ContactPerson } from '../../../types/customer';

interface ContactListProps {
  customerId: string;
}

export const ContactList: React.FC<ContactListProps> = ({ customerId }) => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<ContactPerson | null>(null);
  const [form] = Form.useForm();

  const { data: contacts, isLoading } = useQuery<ContactPerson[]>({
    queryKey: ['contacts', customerId],
    queryFn: async () => {
      const response = await api.get(`/customers/${customerId}/contacts`);
      return response.data.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: (values: any) => api.post(`/customers/${customerId}/contacts`, values),
    onSuccess: () => {
      message.success('Contact added');
      queryClient.invalidateQueries({ queryKey: ['contacts', customerId] });
      setIsModalOpen(false);
      form.resetFields();
    },
  });

  const updateMutation = useMutation({
    mutationFn: (values: any) => api.patch(`/customers/${customerId}/contacts/${editingContact?.id}`, values),
    onSuccess: () => {
      message.success('Contact updated');
      queryClient.invalidateQueries({ queryKey: ['contacts', customerId] });
      setIsModalOpen(false);
      setEditingContact(null);
      form.resetFields();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/customers/${customerId}/contacts/${id}`),
    onSuccess: () => {
      message.success('Contact deleted');
      queryClient.invalidateQueries({ queryKey: ['contacts', customerId] });
    },
  });

  const handleSubmit = (values: any) => {
    if (editingContact) {
      updateMutation.mutate(values);
    } else {
      createMutation.mutate(values);
    }
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: ContactPerson) => (
        <Space>
          <span>{text}</span>
          {record.is_primary && <Tag color="gold">Primary</Tag>}
        </Space>
      ),
    },
    {
      title: 'Position',
      dataIndex: 'position',
      key: 'position',
    },
    {
      title: 'Contact',
      key: 'contact',
      render: (_: any, record: ContactPerson) => (
        <Space direction="vertical" size={0} className="text-xs">
          {record.email && (
            <Space>
              <MailOutlined className="text-gray-400" />
              <span>{record.email}</span>
            </Space>
          )}
          {record.phone && (
            <Space>
              <PhoneOutlined className="text-gray-400" />
              <span>{record.phone}</span>
            </Space>
          )}
          {record.whatsapp && (
            <Space>
              <WhatsAppOutlined className="text-green-500" />
              <span>{record.whatsapp}</span>
            </Space>
          )}
        </Space>
      ),
    },
    {
      title: 'Preferred',
      dataIndex: 'preferred_channel',
      key: 'preferred_channel',
      render: (channel: string) => <Tag>{channel}</Tag>,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: ContactPerson) => (
        <Space>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => {
              setEditingContact(record);
              form.setFieldsValue(record);
              setIsModalOpen(true);
            }}
          />
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            onClick={() => {
              Modal.confirm({
                title: 'Are you sure?',
                content: 'This will delete the contact person.',
                onOk: () => deleteMutation.mutate(record.id),
              });
            }}
          />
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingContact(null);
            form.resetFields();
            setIsModalOpen(true);
          }}
        >
          Add Contact
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={contacts}
        rowKey="id"
        loading={isLoading}
        pagination={false}
      />

      <Modal
        title={editingContact ? 'Edit Contact' : 'Add Contact'}
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          setEditingContact(null);
        }}
        onOk={() => form.submit()}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ is_primary: false, preferred_channel: 'WHATSAPP' }}
        >
          <Form.Item name="name" label="Full Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="position" label="Position">
            <Input />
          </Form.Item>
          <div className="grid grid-cols-2 gap-4">
            <Form.Item name="email" label="Email" rules={[{ type: 'email' }]}>
              <Input />
            </Form.Item>
            <Form.Item name="phone" label="Phone">
              <Input />
            </Form.Item>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Form.Item name="whatsapp" label="WhatsApp">
              <Input />
            </Form.Item>
            <Form.Item name="preferred_channel" label="Preferred Channel">
              <Select>
                <Select.Option value="EMAIL">Email</Select.Option>
                <Select.Option value="WHATSAPP">WhatsApp</Select.Option>
                <Select.Option value="PHONE">Phone</Select.Option>
              </Select>
            </Form.Item>
          </div>
          <Form.Item name="is_primary" label="Primary Contact" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Form.Item name="notes" label="Notes">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};
