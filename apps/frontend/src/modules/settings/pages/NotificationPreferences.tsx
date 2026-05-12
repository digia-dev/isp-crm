import React, { useEffect, useState } from 'react';
import {
  Card,
  Switch,
  Table,
  Typography,
  Button,
  notification,
  Spin,
  Tag,
  Space,
} from 'antd';
import {
  BellOutlined,
  MailOutlined,
  MessageOutlined,
  MobileOutlined,
  SaveOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../services/api';

const { Title, Text } = Typography;

// ── Types ────────────────────────────────────────────────────────────────────

interface PrefRecord {
  event_type: string;
  channel: 'IN_APP' | 'EMAIL' | 'WHATSAPP';
  is_enabled: boolean;
}

interface EventRow {
  key: string;
  event_type: string;
  label: string;
  description: string;
  in_app: boolean;
  email: boolean;
  whatsapp: boolean;
}

// ── Event catalogue ───────────────────────────────────────────────────────────

const EVENT_META: { id: string; label: string; description: string }[] = [
  { id: 'TICKET_CREATED',     label: 'Ticket Created',           description: 'A new helpdesk ticket is assigned to you' },
  { id: 'TICKET_ESCALATED',   label: 'Ticket Escalated',         description: 'A ticket has been escalated to management' },
  { id: 'SLA_ALERT',          label: 'SLA Warning Alert',        description: 'Ticket is nearing its SLA deadline (50% / 80%)' },
  { id: 'SLA_BREACH',         label: 'SLA Breach',               description: 'A ticket has exceeded its SLA resolution time' },
  { id: 'BAST_REVIEW',        label: 'BAST Pending Review',      description: 'A BAST document requires manager approval' },
  { id: 'SURVEY_SCHEDULED',   label: 'Survey Assigned',          description: 'A survey is scheduled and assigned to you' },
  { id: 'SURVEY_STATUS',      label: 'Survey Status Update',     description: 'Your submitted survey was approved or rejected' },
  { id: 'QUOTATION_STATUS',   label: 'Quotation Status Update',  description: 'A quotation you created has been reviewed' },
  { id: 'CUSTOMER_ACTIVATED', label: 'Customer Activated',       description: "A customer's internet service is now active" },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function buildRows(prefs: PrefRecord[]): EventRow[] {
  return EVENT_META.map(({ id, label, description }) => {
    const get = (ch: PrefRecord['channel']) => {
      const p = prefs.find((r) => r.event_type === id && r.channel === ch);
      return p ? p.is_enabled : true; // default ON when no record exists
    };
    return { key: id, event_type: id, label, description, in_app: get('IN_APP'), email: get('EMAIL'), whatsapp: get('WHATSAPP') };
  });
}

// ── Component ─────────────────────────────────────────────────────────────────

export const NotificationPreferences: React.FC = () => {
  const queryClient = useQueryClient();
  const [rows, setRows] = useState<EventRow[]>([]);
  const [isDirty, setIsDirty] = useState(false);

  const { data: apiPrefs, isLoading } = useQuery<PrefRecord[]>({
    queryKey: ['notification-preferences'],
    queryFn: async () => {
      const res = await api.get('/notifications/preferences');
      return res.data;
    },
  });

  useEffect(() => {
    setRows(buildRows(apiPrefs ?? []));
    setIsDirty(false);
  }, [apiPrefs]);

  const saveMutation = useMutation({
    mutationFn: async (payload: { preferences: PrefRecord[] }) => {
      await api.post('/notifications/preferences', payload);
    },
    onSuccess: () => {
      notification.success({ message: 'Preferences saved' });
      queryClient.invalidateQueries({ queryKey: ['notification-preferences'] });
      setIsDirty(false);
    },
    onError: (err: any) => {
      notification.error({
        message: 'Failed to save preferences',
        description: err?.response?.data?.message ?? 'Unexpected error',
      });
    },
  });

  const toggle = (eventType: string, channel: 'in_app' | 'email' | 'whatsapp', value: boolean) => {
    setRows((prev) => prev.map((r) => r.event_type === eventType ? { ...r, [channel]: value } : r));
    setIsDirty(true);
  };

  const handleSave = () => {
    const preferences: PrefRecord[] = [];
    rows.forEach((r) => {
      preferences.push({ event_type: r.event_type, channel: 'IN_APP',   is_enabled: r.in_app });
      preferences.push({ event_type: r.event_type, channel: 'EMAIL',    is_enabled: r.email });
      preferences.push({ event_type: r.event_type, channel: 'WHATSAPP', is_enabled: r.whatsapp });
    });
    saveMutation.mutate({ preferences });
  };

  const columns = [
    {
      title: 'Notification Event',
      dataIndex: 'label',
      key: 'label',
      render: (label: string, record: EventRow) => (
        <div>
          <Text strong>{label}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>{record.description}</Text>
        </div>
      ),
    },
    {
      title: <Space><MobileOutlined style={{ color: '#1890ff' }} /> In-App</Space>,
      key: 'in_app',
      width: 110,
      align: 'center' as const,
      render: (_: any, record: EventRow) => (
        <Switch
          checked={record.in_app}
          onChange={(v) => toggle(record.event_type, 'in_app', v)}
          size="small"
        />
      ),
    },
    {
      title: <Space><MailOutlined style={{ color: '#52c41a' }} /> Email</Space>,
      key: 'email',
      width: 110,
      align: 'center' as const,
      render: (_: any, record: EventRow) => (
        <Switch
          checked={record.email}
          onChange={(v) => toggle(record.event_type, 'email', v)}
          size="small"
        />
      ),
    },
    {
      title: <Space><MessageOutlined style={{ color: '#25D366' }} /> WhatsApp</Space>,
      key: 'whatsapp',
      width: 120,
      align: 'center' as const,
      render: (_: any, record: EventRow) => (
        <Switch
          checked={record.whatsapp}
          onChange={(v) => toggle(record.event_type, 'whatsapp', v)}
          size="small"
        />
      ),
    },
  ];

  return (
    <div style={{ padding: 24, maxWidth: 900, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <BellOutlined style={{ fontSize: 28, color: '#1890ff' }} />
          <div>
            <Title level={4} style={{ margin: 0 }}>Notification Preferences</Title>
            <Text type="secondary">Control which channels you receive alerts on per event type.</Text>
          </div>
        </div>
        <Space>
          {isDirty && <Tag color="orange">Unsaved changes</Tag>}
          <Button
            type="primary"
            icon={<SaveOutlined />}
            onClick={handleSave}
            loading={saveMutation.isPending}
            disabled={!isDirty}
          >
            Save Preferences
          </Button>
        </Space>
      </div>

      <Card>
        {/* Info banner */}
        <div
          style={{
            background: '#e6f7ff',
            border: '1px solid #91d5ff',
            borderRadius: 6,
            padding: '10px 16px',
            marginBottom: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 13,
          }}
        >
          <InfoCircleOutlined style={{ color: '#1890ff' }} />
          <span>
            <strong>In-App</strong> notifications appear in the bell icon drawer.&nbsp;
            <strong>Email</strong> requires a valid email on your profile.&nbsp;
            <strong>WhatsApp</strong> requires a configured provider — falls back to email on failure.
          </span>
        </div>

        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '48px 0' }}>
            <Spin size="large" />
          </div>
        ) : (
          <Table
            columns={columns}
            dataSource={rows}
            rowKey="key"
            pagination={false}
            size="middle"
          />
        )}
      </Card>

      <div style={{ marginTop: 12, textAlign: 'center', fontSize: 12, color: '#aaa' }}>
        Changes take effect immediately after saving.
      </div>
    </div>
  );
};
