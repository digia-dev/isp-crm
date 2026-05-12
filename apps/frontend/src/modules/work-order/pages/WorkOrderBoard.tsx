import React, { useState, useEffect } from 'react';
import { Card, Tag, Typography, message, Spin, Badge, Avatar, Tooltip } from 'antd';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { api } from '../../../services/api';
import { UserOutlined, ClockCircleOutlined, EnvironmentOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const COLUMNS = [
  { id: 'DRAFT', title: 'Draft', color: 'default' },
  { id: 'ASSIGNED', title: 'Assigned', color: 'blue' },
  { id: 'IN_PROGRESS', title: 'In Progress', color: 'orange' },
  { id: 'BLOCKED', title: 'Blocked', color: 'red' },
  { id: 'DONE', title: 'Done', color: 'green' },
];

export const WorkOrderBoard: React.FC = () => {
  const [workOrders, setWorkOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchWorkOrders = async () => {
    try {
      const response = await api.get('/work-orders');
      setWorkOrders(response.data.data);
    } catch (error: any) {
      message.error('Failed to fetch Work Orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkOrders();
  }, []);

  const onDragEnd = async (result: any) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const newStatus = destination.droppableId;
    const woId = draggableId;

    // Optimistic update
    const originalWorkOrders = [...workOrders];
    const updatedWorkOrders = workOrders.map(wo => 
      wo.id === woId ? { ...wo, status: newStatus } : wo
    );
    setWorkOrders(updatedWorkOrders);

    try {
      await api.patch(`/work-orders/${woId}/status`, { status: newStatus });
      message.success('Status updated');
    } catch (error: any) {
      message.error('Failed to update status');
      setWorkOrders(originalWorkOrders);
    }
  };

  if (loading) return <div className="flex justify-center p-12"><Spin size="large" /></div>;

  return (
    <div className="p-6">
      <Title level={2} className="mb-6">Work Order Board</Title>
      
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4" style={{ minHeight: 'calc(100vh - 200px)' }}>
          {COLUMNS.map(column => (
            <div key={column.id} className="bg-gray-100 rounded-lg p-3 min-w-[300px] flex flex-col">
              <div className="flex justify-between items-center mb-4 px-2">
                <Text strong uppercase style={{ color: '#555' }}>{column.title}</Text>
                <Badge count={workOrders.filter(wo => wo.status === column.id).length} showZero color={column.color as any} />
              </div>

              <Droppable droppableId={column.id}>
                {(provided) => (
                  <div
                    {...provided.droppableId}
                    ref={provided.innerRef}
                    className="flex-1"
                  >
                    {workOrders
                      .filter(wo => wo.status === column.id)
                      .map((wo, index) => (
                        <Draggable key={wo.id} draggableId={wo.id} index={index}>
                          {(provided) => (
                            <Card
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className="mb-3 shadow-sm hover:shadow-md transition-shadow"
                              size="small"
                            >
                              <div className="flex justify-between items-start mb-2">
                                <Text strong className="text-blue-600">{wo.wo_number}</Text>
                                <Tag color={wo.priority === 'URGENT' ? 'red' : wo.priority === 'HIGH' ? 'orange' : 'blue'}>
                                  {wo.priority}
                                </Tag>
                              </div>
                              
                              <Text block className="mb-2" ellipsis={{ tooltip: true }}>
                                {wo.customer.company_name || wo.customer.individual_name}
                              </Text>

                              <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
                                <EnvironmentOutlined />
                                <span className="truncate">{wo.location_address}</span>
                              </div>

                              <div className="flex items-center gap-2 text-gray-500 text-xs mb-3">
                                <ClockCircleOutlined />
                                <span>{wo.scheduled_date ? dayjs(wo.scheduled_date).format('DD MMM YYYY') : 'TBD'}</span>
                              </div>

                              <div className="flex justify-between items-center border-t pt-2">
                                <div className="flex items-center gap-1">
                                  <Avatar size="small" icon={<UserOutlined />} />
                                  <Text type="secondary" size="small">
                                    {wo.assigned_user?.full_name || wo.assigned_NOC?.company_name || 'Unassigned'}
                                  </Text>
                                </div>
                                <Tooltip title="View Details">
                                  <Badge status="processing" />
                                </Tooltip>
                              </div>
                            </Card>
                          )}
                        </Draggable>
                      ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
};
