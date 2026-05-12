import React from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { Card, Tag, Typography, Space, Avatar, Tooltip, message, Empty } from 'antd';
import { UserOutlined, ClockCircleOutlined, DollarOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../services/api';
import type { Opportunity, OpportunityStage, OpportunityListResponse } from '../../../types/opportunity';
import dayjs from 'dayjs';

const { Text, Title } = Typography;

const STAGES: { key: OpportunityStage; label: string; color: string }[] = [
  { key: 'NEW', label: 'New Lead', color: '#1890ff' },
  { key: 'QUALIFYING', label: 'Qualifying', color: '#722ed1' },
  { key: 'PRESALES', label: 'Presales', color: '#faad14' },
  { key: 'QUOTED', label: 'Quoted', color: '#13c2c2' },
  { key: 'CONFIRMED', label: 'Confirmed', color: '#52c41a' },
  { key: 'SUBSCRIBED', label: 'Subscribed', color: '#eb2f96' },
  { key: 'LOST', label: 'Lost', color: '#f5222d' },
];

export const KanbanBoard: React.FC = () => {
  const queryClient = useQueryClient();

  const { data: resp, isLoading } = useQuery<OpportunityListResponse>({
    queryKey: ['opportunities'],
    queryFn: async () => {
      const response = await api.get('/opportunities');
      return response.data;
    },
  });

  const updateStageMutation = useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: OpportunityStage }) =>
      api.patch(`/opportunities/${id}/stage`, { stage }),
    onSuccess: () => {
      message.success('Stage updated successfully');
      queryClient.invalidateQueries({ queryKey: ['opportunities'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Failed to update stage');
    },
  });

  const opportunities = resp?.data || [];

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const newStage = destination.droppableId as OpportunityStage;
    updateStageMutation.mutate({ id: draggableId, stage: newStage });
  };

  const getStageOpportunities = (stage: OpportunityStage) =>
    opportunities.filter((opp) => opp.stage === stage);

  if (isLoading) return <div>Loading...</div>;

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex overflow-x-auto pb-4 gap-4 h-[calc(100vh-200px)]">
        {STAGES.map((stage) => (
          <div key={stage.key} className="flex-shrink-0 w-80 flex flex-col bg-gray-50 rounded-lg p-2 border border-gray-200">
            <div className="flex items-center justify-between mb-4 px-2">
              <Space>
                <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: stage.color }} />
                <Title level={5} style={{ margin: 0 }}>{stage.label}</Title>
              </Space>
              <Tag color={stage.color}>{getStageOpportunities(stage.key).length}</Tag>
            </div>

            <Droppable droppableId={stage.key}>
              {(provided, snapshot) => (
                <div
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  className={`flex-1 overflow-y-auto space-y-3 p-1 transition-colors rounded ${
                    snapshot.isDraggingOver ? 'bg-blue-50' : ''
                  }`}
                  style={{ minHeight: 100 }}
                >
                  {getStageOpportunities(stage.key).map((opp, index) => (
                    <Draggable key={opp.id} draggableId={opp.id} index={index}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          style={{
                            ...provided.draggableProps.style,
                          }}
                        >
                          <Card
                            size="small"
                            hoverable
                            className={`shadow-sm border-l-4 ${snapshot.isDragging ? 'shadow-lg' : ''}`}
                            style={{ borderLeftColor: stage.color }}
                          >
                            <div className="flex flex-col gap-2">
                              <Text strong className="text-sm">{opp.title}</Text>
                              <Text type="secondary" className="text-xs">
                                {opp.customer.company_name || opp.customer.individual_name}
                              </Text>
                              
                              <div className="flex justify-between items-center mt-2">
                                <Space className="text-xs text-gray-400">
                                  <DollarOutlined />
                                  <Text type="secondary">
                                    {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(opp.estimated_value)}
                                  </Text>
                                </Space>
                                <Tag color="blue" className="text-[10px] m-0">{opp.probability}%</Tag>
                              </div>

                              <div className="flex justify-between items-center mt-1">
                                <Space className="text-xs text-gray-400">
                                  <ClockCircleOutlined />
                                  <span>{dayjs(opp.close_date_target).format('DD MMM')}</span>
                                </Space>
                                <Tooltip title={`PIC: ${opp.sales_pic.full_name}`}>
                                  <Avatar size="small" icon={<UserOutlined />} />
                                </Tooltip>
                              </div>
                            </div>
                          </Card>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                  {getStageOpportunities(stage.key).length === 0 && !snapshot.isDraggingOver && (
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={false} className="opacity-40" />
                  )}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  );
};
