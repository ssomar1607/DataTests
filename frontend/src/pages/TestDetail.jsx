import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Button,
  Box,
  Grid,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  PlayArrow as PlayIcon,
  Edit as EditIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { getTest, getTestExecutions, executeTest } from '../services/api';

const TestDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [test, setTest] = useState(null);
  const [executions, setExecutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [executing, setExecuting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      const [testRes, executionsRes] = await Promise.all([
        getTest(id),
        getTestExecutions(id, 20),
      ]);
      setTest(testRes.data);
      setExecutions(executionsRes.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load test');
    } finally {
      setLoading(false);
    }
  };

  const handleExecute = async () => {
    setExecuting(true);
    try {
      await executeTest(id);
      // Reload executions
      const executionsRes = await getTestExecutions(id, 20);
      setExecutions(executionsRes.data);
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to execute test');
    } finally {
      setExecuting(false);
    }
  };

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

  const getTestStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'success';
      case 'pending':
        return 'warning';
      case 'rejected':
        return 'error';
      case 'archived':
        return 'default';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Container sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
        <Button startIcon={<BackIcon />} onClick={() => navigate('/tests')} sx={{ mt: 2 }}>
          Back to Tests
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Button startIcon={<BackIcon />} onClick={() => navigate('/tests')}>
          Back to Tests
        </Button>
        <Box sx={{ display: 'flex', gap: 2 }}>
          {['pending', 'rejected'].includes(test.status) && (
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => navigate(`/tests/${test.id}/edit`)}
            >
              Edit Test
            </Button>
          )}
          {test.status === 'approved' && (
            <Button
              variant="contained"
              startIcon={<PlayIcon />}
              onClick={handleExecute}
              disabled={executing}
            >
              {executing ? 'Executing...' : 'Execute Test'}
            </Button>
          )}
        </Box>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper
            elevation={0}
            sx={{
              p: 4,
              borderRadius: 3,
              background: 'linear-gradient(135deg, rgba(26, 31, 58, 0.98) 0%, rgba(15, 20, 40, 0.98) 100%)',
              border: '2px solid rgba(0, 229, 255, 0.2)',
              boxShadow: '0 20px 60px 0 rgba(0, 229, 255, 0.15)',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <Box>
                <Typography
                  variant="h4"
                  gutterBottom
                  sx={{
                    background: 'linear-gradient(135deg, #00e5ff 0%, #ff1744 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    fontWeight: 800,
                  }}
                >
                  {test.name}
                </Typography>
                {test.description && (
                  <Typography variant="body1" color="text.secondary" paragraph>
                    {test.description}
                  </Typography>
                )}
              </Box>
              <Chip
                label={test.status}
                color={getTestStatusColor(test.status)}
              />
            </Box>

            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Test ID
                </Typography>
                <Typography variant="body1">{test.id}</Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Condition Type
                </Typography>
                <Typography variant="body1">
                  {test.condition_type.replace(/_/g, ' ').toUpperCase()}
                </Typography>
              </Grid>

              {test.condition_value && (
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Condition Value
                  </Typography>
                  <Typography variant="body1">{test.condition_value}</Typography>
                </Grid>
              )}

              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Tags
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {test.tags && test.tags.length > 0 ? (
                    test.tags.map((tag) => (
                      <Chip
                        key={tag}
                        label={tag}
                        size="small"
                        variant="outlined"
                        color="primary"
                      />
                    ))
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No tags
                    </Typography>
                  )}
                </Box>
              </Grid>

              {test.category && (
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Category
                  </Typography>
                  <Chip
                    label={test.category}
                    size="small"
                    variant="outlined"
                    sx={{
                      borderColor: 'primary.main',
                      color: 'primary.main',
                      fontWeight: 600,
                    }}
                  />
                </Grid>
              )}

              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Scheduled
                </Typography>
                <Chip
                  label={test.schedule_enabled ? 'Yes' : 'No'}
                  color={test.schedule_enabled ? 'success' : 'default'}
                  size="small"
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Created At
                </Typography>
                <Typography variant="body1">
                  {format(new Date(test.created_at), 'PPpp')}
                </Typography>
              </Grid>

              {test.approved_at && (
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Approved At
                  </Typography>
                  <Typography variant="body1">
                    {format(new Date(test.approved_at), 'PPpp')}
                  </Typography>
                </Grid>
              )}
            </Grid>

            <Box sx={{ mt: 3 }}>
              <Typography
                variant="subtitle2"
                gutterBottom
                sx={{
                  color: 'primary.main',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  fontSize: '0.75rem',
                }}
              >
                💻 SQL Query
              </Typography>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.4) 0%, rgba(0, 20, 40, 0.4) 100%)',
                  border: '2px solid rgba(0, 229, 255, 0.3)',
                  borderRadius: 2,
                  fontFamily: '"Fira Code", "Courier New", monospace',
                  fontSize: '0.9rem',
                  overflow: 'auto',
                  boxShadow: '0 8px 24px 0 rgba(0, 229, 255, 0.1)',
                }}
              >
                <pre style={{ margin: 0, color: '#00ff88' }}>{test.sql_query}</pre>
              </Paper>
            </Box>

            {/* Email Notifications */}
            {((test.trigger_on_success && test.trigger_on_success.some(t => t.type === 'email')) ||
              (test.trigger_on_failure && test.trigger_on_failure.some(t => t.type === 'email'))) && (
              <Box sx={{ mt: 3 }}>
                <Typography
                  variant="subtitle2"
                  gutterBottom
                  sx={{
                    color: 'primary.main',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    fontSize: '0.75rem',
                  }}
                >
                  📧 Email Notifications
                </Typography>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    background: 'rgba(0, 229, 255, 0.05)',
                    border: '1px solid rgba(0, 229, 255, 0.2)',
                    borderRadius: 2,
                  }}
                >
                  {test.trigger_on_success && test.trigger_on_success.some(t => t.type === 'email') && (
                    <Box sx={{ mb: test.trigger_on_failure?.some(t => t.type === 'email') ? 2 : 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: 'success.main', mb: 0.5 }}>
                        On Success:
                      </Typography>
                      {test.trigger_on_success
                        .filter(t => t.type === 'email')
                        .map((trigger, idx) => (
                          <Typography key={idx} variant="body2" color="text.secondary">
                            {trigger.config.recipients}
                          </Typography>
                        ))}
                    </Box>
                  )}
                  {test.trigger_on_failure && test.trigger_on_failure.some(t => t.type === 'email') && (
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: 'error.main', mb: 0.5 }}>
                        On Failure:
                      </Typography>
                      {test.trigger_on_failure
                        .filter(t => t.type === 'email')
                        .map((trigger, idx) => (
                          <Typography key={idx} variant="body2" color="text.secondary">
                            {trigger.config.recipients}
                          </Typography>
                        ))}
                    </Box>
                  )}
                </Paper>
              </Box>
            )}

            {test.schedule_config && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Schedule Configuration
                </Typography>
                <Paper sx={{ p: 2, bgcolor: '#f5f5f5' }}>
                  {test.schedule_config.days && test.schedule_config.days.length > 0 && (
                    <Typography variant="body2">
                      <strong>Days:</strong> {test.schedule_config.days.map(d => {
                        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
                        return days[d];
                      }).join(', ')}
                    </Typography>
                  )}
                  {test.schedule_config.hours && test.schedule_config.hours.length > 0 && (
                    <Typography variant="body2">
                      <strong>Hours:</strong> {test.schedule_config.hours.map(h => h.toString().padStart(2, '0')).join(', ')}
                    </Typography>
                  )}
                  {test.schedule_config.minutes && test.schedule_config.minutes.length > 0 && (
                    <Typography variant="body2">
                      <strong>Minutes:</strong> {test.schedule_config.minutes.map(m => m.toString().padStart(2, '0')).join(', ')}
                    </Typography>
                  )}
                  {test.schedule_config.days && test.schedule_config.hours && test.schedule_config.minutes && (
                    <Typography variant="caption" color="primary" sx={{ mt: 1, display: 'block' }}>
                      Example: Next run could be on{' '}
                      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][test.schedule_config.days[0]]}
                      {' '}at {test.schedule_config.hours[0].toString().padStart(2, '0')}:{test.schedule_config.minutes[0].toString().padStart(2, '0')}
                    </Typography>
                  )}
                </Paper>
              </Box>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              background: 'linear-gradient(135deg, rgba(26, 31, 58, 0.98) 0%, rgba(15, 20, 40, 0.98) 100%)',
              border: '2px solid rgba(0, 229, 255, 0.2)',
              boxShadow: '0 20px 60px 0 rgba(0, 229, 255, 0.15)',
            }}
          >
            <Typography
              variant="h5"
              gutterBottom
              sx={{
                color: 'primary.main',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
              }}
            >
              📊 Execution History
            </Typography>

            {executions.length === 0 ? (
              <Alert
                severity="info"
                sx={{
                  background: 'rgba(0, 229, 255, 0.1)',
                  border: '1px solid rgba(0, 229, 255, 0.3)',
                }}
              >
                No executions yet
              </Alert>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead sx={{ background: 'rgba(0, 229, 255, 0.05)' }}>
                    <TableRow>
                      <TableCell>Executed At</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Condition Met</TableCell>
                      <TableCell>Row Count</TableCell>
                      <TableCell>Execution Time (ms)</TableCell>
                      <TableCell>Error</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {executions.map((execution) => (
                      <TableRow key={execution.id}>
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
                        <TableCell>
                          {execution.error_message ? (
                            <Typography
                              variant="body2"
                              color="error"
                              sx={{
                                maxWidth: 300,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                              title={execution.error_message}
                            >
                              {execution.error_message}
                            </Typography>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default TestDetail;
