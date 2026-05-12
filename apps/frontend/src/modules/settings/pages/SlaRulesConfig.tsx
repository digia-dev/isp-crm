import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, Button, Modal, Form, InputNumber, notification, Card, Tag } from 'antd';
import { api } from '../../../services/api';

interface SlaRule {
  id: string;
  priority: string;
  response_time_minutes: number;
  resolution_time_minutes: number;
  description: string;
  is_active: boolean;
}

const priorityColors: Record<string, string> = {
  LOW: 'success',
  MEDIUM: 'warning',
  HIGH: 'error',
  CRITICAL: 'magenta',
};

export const SlaRulesConfig: React.FC = () => {
  const queryClient = useQueryClient();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingRule, setEditingRule] = useState<SlaRule | null>(null);
  const [form] = Form.useForm();

  const { data: rules, isLoading } = useQuery<SlaRule[]>({
    queryKey: ['sla-rules'],
    queryFn: async () => {
      const res = await api.get('/sla-rules');
      return res.data;
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: Partial<SlaRule>) => {
      if (editingRule) {
        await api.patch(`/sla-rules/${editingRule.id}`, values);
      } else {
        await api.post('/sla-rules', values);
      }
    },
    onSuccess: () => {
      notification.success({ message: 'SLA Rule saved successfully' });
      setIsModalVisible(false);
      queryClient.invalidateQueries({ queryKey: ['sla-rules'] });
    },
    onError: (error: any) => {
      notification.error({
        message: 'Error saving SLA rule',
        description: error.response?.data?.message || 'Something went wrong',
      });
    },
  });

  const showEditModal = (rule: SlaRule) => {
    setEditingRule(rule);
    form.setFieldsValue({
      response_time_minutes: rule.response_time_minutes,
      resolution_time_minutes: rule.resolution_time_minutes,
    });
    setIsModalVisible(true);
  };

  const handleOk = () => {
    form.validateFields().then((values) => {
      mutation.mutate(values);
    });
  };

  const columns = [
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: string) => <Tag color={priorityColors[priority] || 'default'}>{priority}</Tag>,
    },
    {
      title: 'Response Time (mins)',
      dataIndex: 'response_time_minutes',
      key: 'response_time_minutes',
    },
    {
      title: 'Resolution Time (mins)',
      dataIndex: 'resolution_time_minutes',
      key: 'resolution_time_minutes',
    },
    {
      title: 'Action',
      key: 'action',
      render: (_: any, record: SlaRule) => (
        <Button type="link" onClick={() => showEditModal(record)}>
          Edit
        </Button>
      ),
    },
  ];

  return (
    <Card title="SLA Rules Configuration" bordered={false} className="shadow-sm">
      <Table 
        dataSource={rules} 
        columns={columns} 
        rowKey="id" 
        loading={isLoading} 
        pagination={false} 
      />

      <Modal
        title={`Edit SLA Rule - ${editingRule?.priority}`}
        open={isModalVisible}
        onOk={handleOk}
        onCancel={() => setIsModalVisible(false)}
        confirmLoading={mutation.isPending}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="response_time_minutes"
            label="Response Time (minutes)"
            rules={[{ required: true, message: 'Please input response time!' }]}
          >
            <InputNumber min={1} className="w-full" />
          </Form.Item>
          <Form.Item
            name="resolution_time_minutes"
            label="Resolution Time (minutes)"
            rules={[{ required: true, message: 'Please input resolution time!' }]}
          >
            <InputNumber min={1} className="w-full" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};
