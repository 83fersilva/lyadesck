import type { ReactNode } from 'react';
import { Box, Card, Chip, Typography } from '@mui/material';

type Metric = {
  label: string;
  value: number;
  icon: ReactNode;
  color: string;
};

type DashboardMetricsProps = {
  metrics: Metric[];
};

export default function DashboardMetrics({
  metrics
}: DashboardMetricsProps) {
  return (
    <Box className="metrics-grid">
      {metrics.map((metric) => (
        <Card className="metric-card" key={metric.label}>
          <Box className="metric-header">
            <Box className={`metric-icon ${metric.color}`}>
              {metric.icon}
            </Box>

            <Chip
              size="small"
              label="Atualizado"
            />
          </Box>

          <Typography className="metric-value">
            {metric.value}
          </Typography>

          <Typography className="metric-label">
            {metric.label}
          </Typography>
        </Card>
      ))}
    </Box>
  );
}
