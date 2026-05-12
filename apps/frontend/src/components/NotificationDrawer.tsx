import React, { useEffect, useState } from 'react';
import {
  Drawer,
  List,
  Badge,
  Button,
  Typography,
  Spin,
  Tooltip,
  notification,
  Empty,
} from 'antd';
import {
  BellOutlined,
  CheckCircleOutlined,
  InfoCircleOutlined,
  WarningOutlined,
  CheckOutlined,
} from '@ant-design/icons';
import { io, Socket } from 'socket.io-client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { useAuthStore } from '../store/auth.store';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const { Text } = Typography;

// ── Types ────────────────────────────────────────────────────────────────────

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  event_type: string;
  status: 'UNREAD' | 'READ' | 'ARCHIVED';
  created_at: string;
  payload?: Record<string, unknown>;
}

// ── Helper: pick icon + colour by event type ──────────────────────────────────

function getIcon(eventType: string) {
  if (eventType.startsWith('SLA'))
    return <WarningOutlined style={{ color: '#f5222d' }} />;
  if (eventType.includes('CREATED') || eventType.includes('ACTIVATED') || eventType.includes('SCHEDULED'))
    return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
  return <InfoCircleOutlined style={{ color: '#1890ff' }} />;
}

// ── Component ─────────────────────────────────────────────────────────────────

export const NotificationDrawer: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [, setSocket] = useState<Socket | null>(null);
  const { accessToken } = useAuthStore();
  const queryClient = useQueryClient();

  // ── Queries ────────────────────────────────────────────────────────────────

  const { data: unreadCount = 0 } = useQuery<number>({
    queryKey: ['notifications', 'unread-count'],
    queryFn: async () => {
      const res = await api.get('/notifications/unread-count');
      return res.data;
    },
    enabled: !!accessToken,
    refetchInterval: 60_000, // poll every minute as backup
  });

  const { data: notificationsData, isLoading } = useQuery<NotificationItem[]>({
    queryKey: ['notifications', 'list'],
    queryFn: async () => {
      const res = await api.get('/notifications?limit=50');
      return res.data.items as NotificationItem[];
    },
    enabled: open,
  });

  // ── Mutations ──────────────────────────────────────────────────────────────

  const markReadMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      await api.patch('/notifications/read-all');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  // ── Socket.IO — real-time push (T-069) ─────────────────────────────────────

  useEffect(() => {
    if (!accessToken) return;

    const baseURL =
      (import.meta.env.VITE_API_URL as string | undefined)?.replace('/v1', '') ??
      'http://localhost:3000';

    const socket = io(`${baseURL}/notifications`, {
      auth: { token: accessToken },
      reconnectionAttempts: 5,
    });

    socket.on('connect', () => {
      console.log('[WS] Notifications connected');
    });

    // T-069: Real-time push → invalidate + show toast
    socket.on('notification', (payload: NotificationItem) => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });

      notification.open({
        message: payload.title,
        description: payload.message,
        icon: getIcon(payload.event_type),
        placement: 'topRight',
        duration: 6,
      });
    });

    socket.on('disconnect', () => {
      console.log('[WS] Notifications disconnected');
    });

    setSocket(socket);
    return () => { socket.disconnect(); };
  }, [accessToken, queryClient]);

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <>
      <Tooltip title="Notifications">
        <Badge count={unreadCount} overflowCount={99}>
          <Button
            type="text"
            icon={<BellOutlined style={{ fontSize: 20 }} />}
            onClick={() => setOpen(true)}
            aria-label="Open notifications"
          />
        </Badge>
      </Tooltip>

      <Drawer
        title={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <span>
              Notifications{' '}
              {unreadCount > 0 && (
                <Badge
                  count={unreadCount}
                  overflowCount={99}
                  style={{ marginLeft: 6, backgroundColor: '#1890ff' }}
                />
              )}
            </span>
            {unreadCount > 0 && (
              <Button
                type="link"
                size="small"
                icon={<CheckOutlined />}
                onClick={() => markAllReadMutation.mutate()}
                loading={markAllReadMutation.isPending}
              >
                Mark all read
              </Button>
            )}
          </div>
        }
        placement="right"
        onClose={() => setOpen(false)}
        open={open}
        width={420}
        styles={{ body: { padding: 0 } }}
      >
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
            <Spin />
          </div>
        ) : !notificationsData?.length ? (
          <Empty
            description="No notifications yet"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            style={{ marginTop: 80 }}
          />
        ) : (
          <List
            itemLayout="horizontal"
            dataSource={notificationsData}
            renderItem={(item) => (
              <List.Item
                style={{
                  cursor: 'pointer',
                  padding: '14px 20px',
                  background: item.status === 'UNREAD' ? 'rgba(24,144,255,0.05)' : undefined,
                  borderLeft: item.status === 'UNREAD' ? '3px solid #1890ff' : '3px solid transparent',
                  transition: 'background 0.2s',
                }}
                onClick={() => {
                  if (item.status === 'UNREAD') markReadMutation.mutate(item.id);
                }}
              >
                <List.Item.Meta
                  avatar={<div style={{ marginTop: 3 }}>{getIcon(item.event_type)}</div>}
                  title={
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text strong={item.status === 'UNREAD'} style={{ fontSize: 13 }}>
                        {item.title}
                      </Text>
                      <Text type="secondary" style={{ fontSize: 11, whiteSpace: 'nowrap', marginLeft: 8 }}>
                        {dayjs(item.created_at).fromNow()}
                      </Text>
                    </div>
                  }
                  description={
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {item.message}
                    </Text>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Drawer>
    </>
  );
};
