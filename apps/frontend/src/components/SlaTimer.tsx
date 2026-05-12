import React, { useState, useEffect } from 'react';
import { Progress, Tooltip, Tag } from 'antd';
import { ClockCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

interface SlaTimerProps {
  dueDate: string | Date | null;
  createdAt: string | Date;
  status: string; // 'OPEN', 'RESOLVED', 'CLOSED', etc.
  resolvedAt?: string | Date | null;
  breached?: boolean;
}

export const SlaTimer: React.FC<SlaTimerProps> = ({
  dueDate,
  createdAt,
  status,
  resolvedAt,
  breached,
}) => {
  const [now, setNow] = useState(dayjs());

  useEffect(() => {
    // If ticket is not active, don't tick
    if (!isActive) return;

    const interval = setInterval(() => {
      setNow(dayjs());
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [status]);

  if (!dueDate) return <Tag color="default">No SLA</Tag>;

  const due = dayjs(dueDate);
  const created = dayjs(createdAt);
  
  // If resolved, stop the timer at the resolution time
  const isActive = status !== 'RESOLVED' && status !== 'CLOSED';
  const endTime = isActive ? now : dayjs(resolvedAt || now);

  const totalDuration = due.diff(created, 'minute');
  const elapsedDuration = endTime.diff(created, 'minute');
  
  // Prevent division by zero
  const rawPercent = totalDuration > 0 ? (elapsedDuration / totalDuration) * 100 : 100;
  
  // Cap at 100% for display
  const percent = Math.min(Math.max(Math.round(rawPercent), 0), 100);

  // Determine color based on SLA progress
  let color = '#52c41a'; // Green (Safe)
  if (percent >= 80 || breached) {
    color = '#ff4d4f'; // Red (Danger)
  } else if (percent >= 50) {
    color = '#faad14'; // Orange (Warning)
  }

  // Calculate time remaining
  const minutesRemaining = due.diff(endTime, 'minute');
  const hoursRemaining = Math.floor(Math.abs(minutesRemaining) / 60);
  const minsRemaining = Math.abs(minutesRemaining) % 60;
  
  const timeText = minutesRemaining < 0 
    ? `Breached by ${hoursRemaining}h ${minsRemaining}m`
    : `${hoursRemaining}h ${minsRemaining}m left`;

  const isBreached = minutesRemaining < 0 || breached;

  return (
    <Tooltip title={`SLA Due: ${due.format('DD MMM YYYY, HH:mm')}`}>
      <div className="flex items-center gap-2">
        <Progress
          type="circle"
          percent={percent}
          size={30}
          strokeColor={color}
          format={() => (
            isBreached ? (
              <ExclamationCircleOutlined style={{ color }} />
            ) : (
              <ClockCircleOutlined style={{ color }} />
            )
          )}
        />
        <div className="flex flex-col">
          <span
            className="text-xs font-semibold leading-none"
            style={{ color }}
          >
            {isActive ? 'SLA Timer' : 'SLA (Stopped)'}
          </span>
          <span className="text-xs text-gray-500 mt-1">{timeText}</span>
        </div>
      </div>
    </Tooltip>
  );
};
