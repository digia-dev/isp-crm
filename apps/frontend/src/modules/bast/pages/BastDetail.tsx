import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Card, 
  Descriptions, 
  Badge, 
  Button, 
  Space, 
  Typography, 
  Divider, 
  Row, 
  Col, 
  message,
  Steps,
  Spin,
  Form,
  Modal,
  Input,
  InputNumber
} from 'antd';
import { 
  CheckCircleOutlined, 
  SignatureOutlined, 
  ArrowRightOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import axios from 'axios';
import dayjs from 'dayjs';
import { SignaturePad } from '../../../components/common/SignaturePad';

const { Title } = Typography;

export const BastDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [technicalForm] = Form.useForm();
  const [isTechnicalModalOpen, setIsTechnicalModalOpen] = useState(false);

  const { data: bast, isLoading } = useQuery({
    queryKey: ['bast', id],
    queryFn: async () => {
      const res = await axios.get(`/v1/basts/${id}`);
      return res.data.data;
    }
  });

  const updateTechnicalMutation = useMutation({
    mutationFn: (values: any) => axios.patch(`/v1/basts/${id}/technical-details`, values),
    onSuccess: () => {
      message.success('Technical details updated');
      setIsTechnicalModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ['bast', id] });
    }
  });

  const submitMutation = useMutation({
    mutationFn: () => axios.patch(`/v1/basts/${id}/submit`),
    onSuccess: () => {
      message.success('BAST diajukan untuk review');
      queryClient.invalidateQueries({ queryKey: ['bast', id] });
    }
  });

  const approveMutation = useMutation({
    mutationFn: () => axios.patch(`/v1/basts/${id}/approve`),
    onSuccess: () => {
      message.success('BAST disetujui');
      queryClient.invalidateQueries({ queryKey: ['bast', id] });
    }
  });

  const signMutation = useMutation({
    mutationFn: (data: { type: 'CUSTOMER' | 'COMPANY', signature: string }) => 
      axios.post(`/v1/basts/${id}/signature`, data),
    onSuccess: () => {
      message.success('Tanda tangan berhasil disimpan');
      queryClient.invalidateQueries({ queryKey: ['bast', id] });
    }
  });

  const completeMutation = useMutation({
    mutationFn: () => axios.patch(`/v1/basts/${id}/complete`),
    onSuccess: () => {
      message.success('BAST selesai');
      queryClient.invalidateQueries({ queryKey: ['bast', id] });
    }
  });

  if (isLoading) return <div style={{ textAlign: 'center', padding: 50 }}><Spin size="large" /></div>;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DRAFT': return 'default';
      case 'PENDING_REVIEW': return 'processing';
      case 'APPROVED': return 'cyan';
      case 'SIGNED': return 'blue';
      case 'COMPLETED': return 'success';
      case 'REVISION': return 'error';
      default: return 'default';
    }
  };

  const statusMap = ['DRAFT', 'PENDING_REVIEW', 'APPROVED', 'SIGNED', 'COMPLETED'];
  const currentStep = statusMap.indexOf(bast.status);

  const steps = [
    { title: 'Draft' },
    { title: 'Review' },
    { title: 'Approved' },
    { title: 'Signed' },
    { title: 'Completed' },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Row gutter={[24, 24]}>
        <Col span={24}>
          <Card size="small">
            <Steps current={currentStep} items={steps} />
          </Card>
        </Col>
        
        <Col xs={24} lg={16}>
          <Card 
            title={<Title level={4} style={{ margin: 0 }}>Berita Acara Serah Terima (BAST)</Title>}
            extra={<Badge status={getStatusColor(bast.status) as any} text={bast.status} />}
          >
            <Descriptions bordered column={{ xxl: 2, xl: 2, lg: 2, md: 1, sm: 1, xs: 1 }} size="small">
              <Descriptions.Item label="Nomor BAST">{bast.bast_number}</Descriptions.Item>
              <Descriptions.Item label="Nomor Work Order">{bast.work_order?.wo_number}</Descriptions.Item>
              <Descriptions.Item label="Pelanggan" span={2}>
                {bast.customer?.company_name || bast.customer?.individual_name}
              </Descriptions.Item>
              <Descriptions.Item label="Paket Layanan">{bast.package?.name}</Descriptions.Item>
              <Descriptions.Item label="Tanggal Instalasi">
                {bast.installation_date ? dayjs(bast.installation_date).format('DD MMM YYYY') : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="IP Address">{bast.ip_address || '-'}</Descriptions.Item>
              <Descriptions.Item label="Hasil Speed Test">
                {bast.speed_test_down ? `${bast.speed_test_down} Mbps Down / ${bast.speed_test_up} Mbps Up` : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Catatan Pengujian" span={2}>
                {bast.test_result_notes || '-'}
              </Descriptions.Item>
            </Descriptions>

            <Divider orientation="left">Konfirmasi Tanda Tangan</Divider>
            <Row gutter={16}>
              <Col span={12}>
                <Card title="Tanda Tangan Pelanggan" size="small" style={{ textAlign: 'center', minHeight: 180 }}>
                  {bast.customer_signature_id ? (
                     <div>
                       <img 
                        src={`/api/v1/documents/view/${bast.customer_signature?.file_path}`} 
                        alt="Customer Sig" 
                        style={{ maxWidth: '100%', maxHeight: 120 }} 
                       />
                       <p style={{ marginTop: 8, fontSize: '12px', color: '#8c8c8c' }}>
                         Ditandatangani pada {dayjs(bast.customer_signature_at).format('DD/MM/YYYY HH:mm')}
                       </p>
                     </div>
                  ) : (
                    <div style={{ padding: '20px 0', color: '#bfbfbf' }}>
                      <SignatureOutlined style={{ fontSize: 32 }} />
                      <p>Belum ditandatangani</p>
                    </div>
                  )}
                </Card>
              </Col>
              <Col span={12}>
                <Card title="Tanda Tangan Perusahaan" size="small" style={{ textAlign: 'center', minHeight: 180 }}>
                  {bast.company_signature_id ? (
                     <div>
                       <img 
                        src={`/api/v1/documents/view/${bast.company_signature?.file_path}`} 
                        alt="Company Sig" 
                        style={{ maxWidth: '100%', maxHeight: 120 }} 
                       />
                       <p style={{ marginTop: 8, fontSize: '12px', color: '#8c8c8c' }}>
                         PIC: {bast.company_signature_by?.full_name}<br/>
                         {dayjs(bast.company_signature_at).format('DD/MM/YYYY HH:mm')}
                       </p>
                     </div>
                  ) : (
                    <div style={{ padding: '20px 0', color: '#bfbfbf' }}>
                      <SignatureOutlined style={{ fontSize: 32 }} />
                      <p>Belum ditandatangani</p>
                    </div>
                  )}
                </Card>
              </Col>
            </Row>
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card title="Kontrol Alur Kerja" headStyle={{ background: '#fafafa' }}>
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              {(bast.status === 'DRAFT' || bast.status === 'REVISION') && (
                <>
                  <Button 
                    type="default" 
                    block 
                    onClick={() => {
                      technicalForm.setFieldsValue({
                        ip_address: bast.ip_address,
                        speed_test_down: bast.speed_test_down,
                        speed_test_up: bast.speed_test_up,
                        test_result_notes: bast.test_result_notes
                      });
                      setIsTechnicalModalOpen(true);
                    }}
                  >
                    Update Data Teknis
                  </Button>
                  <Button 
                    type="primary" 
                    block 
                    icon={<ArrowRightOutlined />} 
                    onClick={() => {
                      if (!bast.ip_address || !bast.speed_test_down) {
                        message.warning('Harap lengkapi Data Teknis terlebih dahulu');
                        return;
                      }
                      submitMutation.mutate();
                    }}
                    loading={submitMutation.isPending}
                  >
                    Ajukan untuk Review
                  </Button>
                </>
              )}

              {bast.status === 'PENDING_REVIEW' && (
                <>
                  <Button 
                    type="primary" 
                    block 
                    icon={<CheckCircleOutlined />} 
                    onClick={() => approveMutation.mutate()}
                    loading={approveMutation.isPending}
                  >
                    Setujui BAST
                  </Button>
                  <Button 
                    danger 
                    block 
                    icon={<ExclamationCircleOutlined />}
                  >
                    Minta Revisi
                  </Button>
                </>
              )}

              {['APPROVED', 'SIGNED'].includes(bast.status) && (
                <>
                  {!bast.customer_signature_id && (
                    <SignaturePad 
                      title="Capture Tanda Tangan Pelanggan" 
                      onSave={(sig) => signMutation.mutate({ type: 'CUSTOMER', signature: sig })} 
                    />
                  )}
                  {!bast.company_signature_id && (
                    <SignaturePad 
                      title="Tanda Tangan Perusahaan (Internal)" 
                      onSave={(sig) => signMutation.mutate({ type: 'COMPANY', signature: sig })} 
                    />
                  )}
                </>
              )}

              {bast.status === 'SIGNED' && (
                <Button 
                  type="primary" 
                  block 
                  size="large" 
                  style={{ height: 50, fontSize: 18 }}
                  onClick={() => completeMutation.mutate()}
                  loading={completeMutation.isPending}
                >
                  Selesaikan BAST
                </Button>
              )}
              
              {bast.status === 'COMPLETED' && (
                <div style={{ textAlign: 'center', padding: 20 }}>
                  <CheckCircleOutlined style={{ fontSize: 48, color: '#52c41a' }} />
                  <p style={{ marginTop: 16, fontWeight: 'bold' }}>BAST Selesai & Terverifikasi</p>
                  
                  {bast.document_id && bast.document && (
                    <Button 
                      type="primary" 
                      block 
                      style={{ marginTop: 16 }}
                      href={`/api/v1/documents/download/${bast.document.file_path}`}
                      target="_blank"
                    >
                      Download Final BAST (PDF)
                    </Button>
                  )}
                </div>
              )}
            </Space>
          </Card>
        </Col>

        {bast.status === 'COMPLETED' && bast.document_id && bast.document && (
          <Col span={24}>
            <Card title="Pratinjau Dokumen Final" style={{ marginTop: 24 }}>
              <iframe 
                src={`/api/v1/documents/view/${bast.document.file_path}`} 
                style={{ width: '100%', height: '800px', border: 'none' }} 
                title="BAST Final PDF"
              />
            </Card>
          </Col>
        )}
      </Row>

      <Modal
        title="Update Data Teknis"
        open={isTechnicalModalOpen}
        onCancel={() => setIsTechnicalModalOpen(false)}
        onOk={() => technicalForm.submit()}
        confirmLoading={updateTechnicalMutation.isPending}
      >
        <Form 
          form={technicalForm} 
          layout="vertical" 
          onFinish={(values) => updateTechnicalMutation.mutate(values)}
        >
          <Form.Item name="ip_address" label="IP Address" rules={[{ required: true, message: 'Harap isi IP Address' }]}>
            <Input placeholder="Contoh: 192.168.1.100" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="speed_test_down" label="Speed Test Down (Mbps)" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="speed_test_up" label="Speed Test Up (Mbps)" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="test_result_notes" label="Catatan Pengujian">
            <Input.TextArea rows={3} placeholder="Tambahkan catatan jika ada..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};
