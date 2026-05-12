import React, { useState } from 'react';
import { Modal, Upload, Button, Form, Select, message, Typography, Space } from 'antd';
import { InboxOutlined, UploadOutlined } from '@ant-design/icons';
import { api } from '../../../services/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

const { Dragger } = Upload;
const { Text } = Typography;

interface DocumentUploadModalProps {
  visible: boolean;
  onClose: () => void;
  entityType: string;
  entityId: string;
  parentDocumentId?: string;
  onSuccess?: () => void;
}

export const DocumentUploadModal: React.FC<DocumentUploadModalProps> = ({
  visible,
  onClose,
  entityType,
  entityId,
  parentDocumentId,
  onSuccess,
}) => {
  const [fileList, setFileList] = useState<any[]>([]);
  const [category, setCategory] = useState<string>('OTHER');
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await api.post('/documents', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return res.data;
    },
    onSuccess: () => {
      message.success(parentDocumentId ? 'New version uploaded' : 'Document uploaded successfully');
      queryClient.invalidateQueries({ queryKey: ['documents', entityType, entityId] });
      if (parentDocumentId) {
        queryClient.invalidateQueries({ queryKey: ['document-versions', parentDocumentId] });
      }
      setFileList([]);
      onClose();
      if (onSuccess) onSuccess();
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Failed to upload document');
    },
  });

  const handleUpload = () => {
    if (fileList.length === 0) {
      message.warning('Please select a file to upload');
      return;
    }

    const formData = new FormData();
    formData.append('file', fileList[0].originFileObj);
    formData.append('category', category);
    formData.append('entity_type', entityType);
    formData.append('entity_id', entityId);
    
    if (parentDocumentId) {
      formData.append('parent_document_id', parentDocumentId);
    }

    uploadMutation.mutate(formData);
  };

  const uploadProps = {
    onRemove: () => {
      setFileList([]);
    },
    beforeUpload: (file: any) => {
      setFileList([file]);
      return false; // Prevent auto-upload
    },
    fileList,
    maxCount: 1,
  };

  return (
    <Modal
      title={parentDocumentId ? 'Upload New Version' : 'Upload Document'}
      open={visible}
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>
          Cancel
        </Button>,
        <Button 
          key="submit" 
          type="primary" 
          icon={<UploadOutlined />} 
          loading={uploadMutation.isPending}
          onClick={handleUpload}
        >
          {parentDocumentId ? 'Upload New Version' : 'Upload'}
        </Button>,
      ]}
    >
      <Form layout="vertical">
        {!parentDocumentId && (
          <Form.Item label="Category" required>
            <Select value={category} onChange={setCategory}>
              <Select.Option value="QUOTATION">Quotation</Select.Option>
              <Select.Option value="CONTRACT">Contract</Select.Option>
              <Select.Option value="BAST">BAST</Select.Option>
              <Select.Option value="SURVEY">Survey</Select.Option>
              <Select.Option value="IDENTITY">Identity (KTP/NPWP)</Select.Option>
              <Select.Option value="SIGNATURE">Signature</Select.Option>
              <Select.Option value="OTHER">Other</Select.Option>
            </Select>
          </Form.Item>
        )}
        
        {parentDocumentId && (
          <div style={{ marginBottom: 16 }}>
            <Text type="secondary">
              This will create a new version of the existing document.
            </Text>
          </div>
        )}

        <Form.Item label="File">
          <Dragger {...uploadProps}>
            <p className="ant-upload-drag-icon">
              <InboxOutlined />
            </p>
            <p className="ant-upload-text">Click or drag file to this area to upload</p>
            <p className="ant-upload-hint">
              Support for a single upload. PDF, Images, or Office documents (Max 50MB).
            </p>
          </Dragger>
        </Form.Item>
      </Form>
    </Modal>
  );
};
