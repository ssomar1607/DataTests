import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
} from '@mui/material';
import { format } from 'date-fns';

const RecentExecutions = ({ executions }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'success':
        return 'success';
      case 'failed':
        return 'error';
      case 'error':
        return 'warning';
      default:
        return 'default';
    }
  };

  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Test Name</TableCell>
            <TableCell>Executed At</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Condition Met</TableCell>
            <TableCell>Row Count</TableCell>
            <TableCell>Execution Time (ms)</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {executions.map((execution) => (
            <TableRow key={execution.id}>
              <TableCell>{execution.test_name || `Test #${execution.test_id}`}</TableCell>
              <TableCell>
                {format(new Date(execution.executed_at), 'PPpp')}
              </TableCell>
              <TableCell>
                <Chip
                  label={execution.status}
                  color={getStatusColor(execution.status)}
                  size="small"
                />
              </TableCell>
              <TableCell>
                {execution.condition_met !== null ? (
                  <Chip
                    label={execution.condition_met ? 'Yes' : 'No'}
                    color={execution.condition_met ? 'success' : 'error'}
                    size="small"
                  />
                ) : (
                  '-'
                )}
              </TableCell>
              <TableCell>{execution.row_count || '-'}</TableCell>
              <TableCell>{execution.execution_time_ms || '-'}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default RecentExecutions;
