import React from 'react';
import { Table, Button, Space, Tag, Typography, Modal, message } from 'antd';
import { DownloadOutlined, HistoryOutlined, FileOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../services/api';
import dayjs from 'dayjs';

const { Text } = Typography;

interface DocumentVersion {
  id: string;
  document_name: string;
  version: number;
  file_size: number;
  mime_type: string;
  status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
  uploaded_at: string;
  uploaded_by: {
    full_name: string;
  };
}

interface DocumentVersionHistoryProps {
  documentId: string;
  visible: boolean;
  onClose: () => void;
}

export const DocumentVersionHistory: React.FC<DocumentVersionHistoryProps> = ({
  documentId,
  visible,
  onClose,
}) => {
  const { data: versions, isLoading } = useQuery<DocumentVersion[]>({
    queryKey: ['document-versions', documentId],
    queryFn: async () => {
      const res = await api.get(`/documents/${documentId}/versions`);
      return res.data.data;
    },
    enabled: visible && !!documentId,
  });

  const handleDownload = async (id: string, fileName: string) => {
    try {
      const res = await api.get(`/documents/${id}/download`);
      const url = res.data.data.url;
      
      // Open in new tab for download
      window.open(url, '_blank');
      message.success(`Downloading ${fileName}`);
    } catch (error) {
      console.error('Download failed', error);
      message.error('Failed to get download link');
    }
  };

  const columns = [
    {
      title: 'Version',
      dataIndex: 'version',
      key: 'version',
      width: 100,
      render: (version: number, record: DocumentVersion) => (
        <Space>
          <Text strong>v{version}</Text>
          {record.status === 'ACTIVE' && <Tag color="green">Current</Tag>}
        </Space>
      ),
    },
    {
      title: 'File Name',
      dataIndex: 'document_name',
      key: 'document_name',
      render: (name: string) => (
        <Space>
          <FileOutlined />
          {name}
        </Space>
      ),
    },
    {
      title: 'Uploaded By',
      dataIndex: ['uploaded_by', 'full_name'],
      key: 'uploaded_by',
    },
    {
      title: 'Date',
      dataIndex: 'uploaded_at',
      key: 'uploaded_at',
      render: (date: string) => dayjs(date).format('DD MMM YYYY HH:mm'),
    },
    {
      title: 'Size',
      dataIndex: 'file_size',
      key: 'file_size',
      render: (size: number) => {
        const kb = size / 1024;
        return kb > 1024 
          ? `${(kb / 1024).toFixed(2)} MB` 
          : `${kb.toFixed(2)} KB`;
      },
    },
    {
      title: 'Action',
      key: 'action',
      render: (_: any, record: DocumentVersion) => (
        <Button 
          type="link" 
          icon={<DownloadOutlined />} 
          onClick={() => handleDownload(record.id, record.document_name)}
        >
          Download
        </Button>
      ),
    },
  ];

  return (
    <Modal
      title={
        <Space>
          <HistoryOutlined />
          Document Version History
        </Space>
      }
      open={visible}
      onCancel={onClose}
      footer={null}
      width={900}
    >
      <Table
        loading={isLoading}
        dataSource={versions}
        columns={columns}
        rowKey="id"
        pagination={false}
        size="middle"
      />
    </Modal>
  );
};
