import React, { useState } from 'react';
import { Form, Input, InputNumber, Switch, Button, Upload, Card, Typography, message, Breadcrumb } from 'antd';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../../../services/api';
import { UploadOutlined, EnvironmentOutlined, SaveOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const SurveySchema = z.object({
  building_type: z.string().min(1, 'Building type is required'),
  floor_level: z.number().int().min(0),
  distance_to_pop: z.number().min(0),
  power_availability: z.boolean(),
  cable_route_notes: z.string().optional(),
  latitude: z.number(),
  longitude: z.number(),
});

type SurveyFormData = z.infer<typeof SurveySchema>;

export const SurveyFillForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState<any[]>([]);

  const { control, handleSubmit, setValue, watch, formState: { errors } } = useForm<SurveyFormData>({
    resolver: zodResolver(SurveySchema),
    defaultValues: {
      power_availability: false,
      floor_level: 0,
      distance_to_pop: 0,
    }
  });

  const captureGPS = () => {
    if (!navigator.geolocation) {
      message.error('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setValue('latitude', position.coords.latitude);
        setValue('longitude', position.coords.longitude);
        message.success('GPS coordinates captured!');
      },
      (error) => {
        message.error('Failed to capture GPS: ' + error.message);
      }
    );
  };

  const onSubmit = async (data: SurveyFormData) => {
    if (fileList.length === 0) {
      message.error('At least one photo is required');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        formData.append(key, value.toString());
      });
      
      fileList.forEach(file => {
        formData.append('photos', file.originFileObj);
      });

      await api.post(`/surveys/${id}/submit`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      message.success('Survey submitted successfully!');
      navigate('/surveys');
    } catch (error: any) {
      message.error('Submission failed: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 max-w-lg mx-auto">
      <Breadcrumb className="mb-4">
        <Breadcrumb.Item><Link to="/dashboard">Dashboard</Link></Breadcrumb.Item>
        <Breadcrumb.Item><Link to="/surveys">Surveys</Link></Breadcrumb.Item>
        <Breadcrumb.Item>Fill Form</Breadcrumb.Item>
      </Breadcrumb>

      <Card className="shadow-lg border-t-4 border-blue-500">
        <Title level={3} className="text-center mb-6">Field Survey Form</Title>
        <Form layout="vertical" onFinish={handleSubmit(onSubmit)}>
          
          <Form.Item label="Building Type" validateStatus={errors.building_type ? 'error' : ''} help={errors.building_type?.message}>
            <Controller
              name="building_type"
              control={control}
              render={({ field }) => <Input {...field} placeholder="e.g. Office Tower, Residential, Factory" />}
            />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item label="Floor Level">
              <Controller
                name="floor_level"
                control={control}
                render={({ field }) => <InputNumber {...field} className="w-full" min={0} />}
              />
            </Form.Item>
            <Form.Item label="Dist. to POP (m)">
              <Controller
                name="distance_to_pop"
                control={control}
                render={({ field }) => <InputNumber {...field} className="w-full" min={0} />}
              />
            </Form.Item>
          </div>

          <Form.Item label="Power Availability">
            <Controller
              name="power_availability"
              control={control}
              render={({ field }) => <Switch checked={field.value} onChange={field.onChange} />}
            />
          </Form.Item>

          <Card size="small" className="bg-gray-50 mb-4 border-dashed">
            <Title level={5} className="mb-2"><EnvironmentOutlined /> Location (GPS)</Title>
            <div className="flex gap-4 items-end mb-2">
              <div className="flex-1">
                <Text type="secondary">Lat: {watch('latitude') || '?'}</Text>
                <br />
                <Text type="secondary">Lng: {watch('longitude') || '?'}</Text>
              </div>
              <Button type="primary" ghost icon={<EnvironmentOutlined />} onClick={captureGPS}>
                Capture
              </Button>
            </div>
          </Card>

          <Form.Item label="Photos (Max 5, Max 10MB each)">
            <Upload
              listType="picture-card"
              fileList={fileList}
              onChange={({ fileList }) => setFileList(fileList)}
              beforeUpload={(file) => {
                const isLt10M = file.size / 1024 / 1024 < 10;
                if (!isLt10M) {
                  message.error('Image must be smaller than 10MB!');
                }
                return false; // Prevent auto upload
              }}
            >
              {fileList.length < 5 && (
                <div>
                  <UploadOutlined />
                  <div style={{ marginTop: 8 }}>Upload</div>
                </div>
              )}
            </Upload>
          </Form.Item>

          <Form.Item label="Cable Route Notes">
            <Controller
              name="cable_route_notes"
              control={control}
              render={({ field }) => <Input.TextArea {...field} rows={3} placeholder="Notes about cable path, obstacles, etc." />}
            />
          </Form.Item>

          <Button 
            type="primary" 
            htmlType="submit" 
            block 
            size="large" 
            loading={loading}
            icon={<SaveOutlined />}
            style={{ height: '50px', borderRadius: '8px' }}
          >
            Submit Survey
          </Button>
        </Form>
      </Card>
    </div>
  );
};
