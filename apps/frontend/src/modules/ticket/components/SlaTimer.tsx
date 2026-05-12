import React, { useEffect, useState } from 'react';
import { Tag, Tooltip } from 'antd';
import { ClockCircleOutlined, CheckCircleOutlined, WarningOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';

dayjs.extend(duration);

interface SlaTimerProps {
  label: string;
  dueAt: string | null;
  completedAt: string | null; // e.g. responded_at or resolved_at
  status: string; // e.g. OPEN, RESOLVED, CLOSED, etc.
}

export const SlaTimer: React.FC<SlaTimerProps> = ({ label, dueAt, completedAt, status }) => {
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isBreached, setIsBreached] = useState(false);

  useEffect(() => {
    if (!dueAt) return;

    const calculateTime = () => {
      const now = dayjs();
      const due = dayjs(dueAt);
      
      if (completedAt) {
        // If completed, check if completed after due date
        const completed = dayjs(completedAt);
        setIsBreached(completed.isAfter(due));
        setTimeLeft(due.diff(completed));
      } else {
        // If not completed, calculate remaining time
        const diff = due.diff(now);
        setIsBreached(diff < 0);
        setTimeLeft(diff);
      }
    };

    calculateTime();

    if (!completedAt && status !== 'CLOSED' && status !== 'RESOLVED') {
      const timer = setInterval(calculateTime, 1000);
      return () => clearInterval(timer);
    }
  }, [dueAt, completedAt, status]);

  if (!dueAt) return null;

  const formatDuration = (ms: number) => {
    const isNegative = ms < 0;
    const absMs = Math.abs(ms);
    const d = dayjs.duration(absMs);
    const hours = Math.floor(d.asHours());
    const mins = d.minutes();
    const secs = d.seconds();
    
    const formatted = `${hours}h ${mins}m ${secs}s`;
    return isNegative ? `-${formatted}` : formatted;
  };

  let color = 'default';
  let icon = <ClockCircleOutlined />;
  
  if (completedAt) {
    color = isBreached ? 'error' : 'success';
    icon = isBreached ? <WarningOutlined /> : <CheckCircleOutlined />;
  } else if (timeLeft !== null) {
    if (isBreached) {
      color = 'error';
    } else {
      // Less than 20% time remaining = warning
      const due = dayjs(dueAt);
      // We don't have the total time here, so we'll just say < 1 hour is warning
      if (timeLeft < 3600000) {
        color = 'warning';
      } else {
        color = 'processing';
      }
    }
  }

  const tooltipText = completedAt 
    ? `Completed at: ${dayjs(completedAt).format('YYYY-MM-DD HH:mm:ss')}`
    : `Due at: ${dayjs(dueAt).format('YYYY-MM-DD HH:mm:ss')}`;

  return (
    <Tooltip title={tooltipText}>
      <Tag color={color} icon={icon} className="min-w-[120px] text-center mb-1">
        {label}: {timeLeft !== null ? formatDuration(timeLeft) : 'N/A'}
      </Tag>
    </Tooltip>
  );
};
