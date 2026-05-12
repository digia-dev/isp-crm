import React from 'react';
import { Typography, Breadcrumb, Button, Space } from 'antd';
import { PlusOutlined, FilterOutlined } from '@ant-design/icons';
import { KanbanBoard } from '../components/KanbanBoard';

const { Title } = Typography;

export const PipelinePage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <Breadcrumb
            items={[
              { title: 'Dashboard' },
              { title: 'Sales Pipeline' },
            ]}
          />
          <Title level={2} style={{ margin: '8px 0' }}>Sales Pipeline</Title>
        </div>
        <Space>
          <Button icon={<FilterOutlined />}>Filters</Button>
          <Button type="primary" icon={<PlusOutlined />}>Create Opportunity</Button>
        </Space>
      </div>

      <KanbanBoard />
    </div>
  );
};
