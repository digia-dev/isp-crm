import React, { useState } from 'react';
import { Steps, Button, Card, Form, Select, InputNumber, DatePicker, Typography, Space, message, Divider, Result, Table, Input } from 'antd';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '../../../services/api';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;

export const QuotationWizard: React.FC = () => {
  const [current, setCurrent] = useState(0);
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [quotationId, setQuotationId] = useState<string | null>(null);

  const { data: opportunitiesResp } = useQuery({
    queryKey: ['opportunities'],
    queryFn: async () => {
      const response = await api.get('/opportunities');
      return response.data;
    },
  });

  const { data: packagesResp } = useQuery({
    queryKey: ['packages'],
    queryFn: async () => {
      const response = await api.get('/settings/service-packages');
      return response.data;
    },
  });

  const createQuotationMutation = useMutation({
    mutationFn: async (values: any) => {
      const response = await api.post('/quotations', {
        ...values,
        valid_until: values.valid_until.toISOString(),
      });
      return response.data;
    },
    onSuccess: (resp) => {
      setQuotationId(resp.data.id);
      message.success('Quotation draft saved');
      setCurrent(current + 1);
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Failed to create quotation');
    },
  });

  const generatePdfMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.post(`/quotations/${id}/generate`);
      return response.data;
    },
    onSuccess: () => {
      message.success('Quotation PDF generated');
      setCurrent(current + 1);
    },
  });

  const steps = [
    {
      title: 'Select Opportunity',
      content: (
        <Form.Item
          name="opportunity_id"
          label="Target Opportunity"
          rules={[{ required: true, message: 'Please select an opportunity' }]}
        >
          <Select
            placeholder="Search opportunity..."
            showSearch
            optionFilterProp="children"
            options={opportunitiesResp?.data.map((opp: any) => ({
              value: opp.id,
              label: `${opp.opportunity_number} - ${opp.title} (${opp.customer.company_name || opp.customer.individual_name})`,
            }))}
          />
        </Form.Item>
      ),
    },
    {
      title: 'Package & Pricing',
      content: (
        <Space direction="vertical" className="w-full" size="large">
          <Form.Item
            name="package_id"
            label="Service Package"
            rules={[{ required: true, message: 'Please select a package' }]}
          >
            <Select
              placeholder="Select service package"
              options={packagesResp?.data.map((pkg: any) => ({
                value: pkg.id,
                label: pkg.name,
              }))}
              onChange={(val) => {
                const pkg = packagesResp?.data.find((p: any) => p.id === val);
                if (pkg) {
                  form.setFieldsValue({
                    monthly_fee: Number(pkg.base_price),
                    setup_fee: 0,
                  });
                }
              }}
            />
          </Form.Item>
          <div className="grid grid-cols-2 gap-4">
            <Form.Item name="monthly_fee" label="Monthly Subscription (IDR)" rules={[{ required: true }]}>
              <InputNumber className="w-full" formatter={(value) => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} />
            </Form.Item>
            <Form.Item name="setup_fee" label="Setup / Installation (IDR)" rules={[{ required: true }]}>
              <InputNumber className="w-full" formatter={(value) => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} />
            </Form.Item>
          </div>
          <Form.Item name="discount_percent" label="Discount (%)" initialValue={0}>
            <InputNumber min={0} max={100} className="w-full" />
          </Form.Item>
        </Space>
      ),
    },
    {
      title: 'Terms & Expiry',
      content: (
        <Space direction="vertical" className="w-full">
          <Form.Item name="valid_until" label="Valid Until" rules={[{ required: true }]}>
            <DatePicker className="w-full" disabledDate={(current) => current && current < dayjs().endOf('day')} />
          </Form.Item>
          <Form.Item name="terms_notes" label="Special Terms & Conditions">
            <Input.TextArea rows={4} placeholder="Add any special requirements or notes..." />
          </Form.Item>
        </Space>
      ),
    },
    {
      title: 'Review & Generate',
      content: (
        <div className="text-center py-10">
          <Paragraph>Great! The quotation draft is ready. Click the button below to generate the formal PDF document and submit it for internal approval.</Paragraph>
          <Button 
            type="primary" 
            size="large" 
            loading={generatePdfMutation.isPending}
            onClick={() => quotationId && generatePdfMutation.mutate(quotationId)}
          >
            Generate PDF & Submit for Approval
          </Button>
        </div>
      ),
    },
  ];

  const handleNext = async () => {
    try {
      await form.validateFields();
      if (current === 2) {
        createQuotationMutation.mutate(form.getFieldsValue());
      } else {
        setCurrent(current + 1);
      }
    } catch (e) {
      // validation failed
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <Card bordered={false} className="shadow-md">
        <Title level={2} className="mb-8">Quotation Wizard</Title>
        <Steps current={current} items={steps.map(s => ({ title: s.title }))} className="mb-12" />
        
        <Form form={form} layout="vertical" className="min-h-[300px]">
          {current < 4 ? steps[current].content : (
            <Result
              status="success"
              title="Quotation Generated Successfully!"
              subTitle="The quotation has been saved as a draft and the PDF is ready for review. You can now track its status in the approval dashboard."
              extra={[
                <Button type="primary" key="dashboard" onClick={() => navigate('/approvals')}>
                  Go to Approvals
                </Button>,
                <Button key="pipeline" onClick={() => navigate('/pipeline')}>
                  Back to Pipeline
                </Button>,
              ]}
            />
          )}
        </Form>

        {current < 3 && (
          <div className="mt-12 flex justify-between">
            <Button disabled={current === 0} onClick={() => setCurrent(current - 1)}>
              Previous
            </Button>
            <Button type="primary" onClick={handleNext} loading={createQuotationMutation.isPending}>
              {current === 2 ? 'Save Draft' : 'Next'}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
};
