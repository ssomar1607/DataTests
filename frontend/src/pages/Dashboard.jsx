import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
} from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { getDashboardKPIs, getRecentExecutions } from '../services/api';
import RecentExecutions from '../components/RecentExecutions';

const COLORS = {
  success: '#00ff88',
  failed: '#ff3d71',
  error: '#ffaa00',
};

const Dashboard = () => {
  const [kpis, setKpis] = useState([]);
  const [recentExecutions, setRecentExecutions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [kpisRes, executionsRes] = await Promise.all([
        getDashboardKPIs(),
        getRecentExecutions(20),
      ]);
      setKpis(kpisRes.data);
      setRecentExecutions(executionsRes.data);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container>
        <Typography>Loading...</Typography>
      </Container>
    );
  }

  const barChartData = kpis.map((kpi) => ({
    period: kpi.period,
    Success: kpi.successful_executions,
    Failed: kpi.failed_executions,
    Error: kpi.error_executions,
  }));

  const last24hKPI = kpis.find((k) => k.period === '24h') || {};
  const pieChartData = [
    { name: 'Success', value: last24hKPI.successful_executions || 0 },
    { name: 'Failed', value: last24hKPI.failed_executions || 0 },
    { name: 'Error', value: last24hKPI.error_executions || 0 },
  ];

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Typography
        variant="h4"
        gutterBottom
        sx={{
          background: 'linear-gradient(135deg, #00e5ff 0%, #ff1744 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: 800,
          mb: 4,
        }}
      >
        🚀 Dashboard
      </Typography>

      {/* KPI Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {kpis.map((kpi) => (
          <Grid item xs={12} sm={6} md={3} key={kpi.period}>
            <Card
              elevation={0}
              sx={{
                borderRadius: 3,
                background: 'linear-gradient(135deg, rgba(26, 31, 58, 0.98) 0%, rgba(15, 20, 40, 0.98) 100%)',
                border: '2px solid rgba(0, 229, 255, 0.3)',
                boxShadow: '0 8px 32px 0 rgba(0, 229, 255, 0.2)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: '0 12px 48px 0 rgba(0, 229, 255, 0.3)',
                  borderColor: 'rgba(0, 229, 255, 0.6)',
                },
              }}
            >
              <CardContent>
                <Typography
                  gutterBottom
                  sx={{
                    color: 'primary.main',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    fontSize: '1.1rem',
                    mb: 2,
                  }}
                >
                  {kpi.period.toUpperCase()}
                </Typography>
                <Typography
                  variant="h3"
                  component="div"
                  sx={{
                    fontWeight: 800,
                    background: 'linear-gradient(135deg, #00e5ff 0%, #00ff88 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    mb: 1,
                  }}
                >
                  {kpi.total_executions}
                </Typography>
                <Typography color="text.secondary" sx={{ fontSize: '1rem', mb: 2 }}>
                  Total Executions
                </Typography>
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 700,
                    color:
                      kpi.success_rate >= 90
                        ? 'success.main'
                        : kpi.success_rate >= 70
                        ? 'warning.main'
                        : 'error.main',
                  }}
                >
                  {kpi.success_rate.toFixed(1)}% Success
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Charts */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={8}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              background: 'linear-gradient(135deg, rgba(26, 31, 58, 0.98) 0%, rgba(15, 20, 40, 0.98) 100%)',
              border: '2px solid rgba(0, 229, 255, 0.2)',
              boxShadow: '0 8px 32px 0 rgba(0, 229, 255, 0.15)',
            }}
          >
            <Typography
              variant="h6"
              gutterBottom
              sx={{
                color: 'primary.main',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
              }}
            >
              📈 Test Executions by Period
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 229, 255, 0.1)" />
                <XAxis dataKey="period" stroke="#00e5ff" />
                <YAxis stroke="#00e5ff" />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(26, 31, 58, 0.95)',
                    border: '2px solid rgba(0, 229, 255, 0.5)',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Bar dataKey="Success" fill={COLORS.success} radius={[8, 8, 0, 0]} />
                <Bar dataKey="Failed" fill={COLORS.failed} radius={[8, 8, 0, 0]} />
                <Bar dataKey="Error" fill={COLORS.error} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              background: 'linear-gradient(135deg, rgba(26, 31, 58, 0.98) 0%, rgba(15, 20, 40, 0.98) 100%)',
              border: '2px solid rgba(0, 229, 255, 0.2)',
              boxShadow: '0 8px 32px 0 rgba(0, 229, 255, 0.15)',
            }}
          >
            <Typography
              variant="h6"
              gutterBottom
              sx={{
                color: 'primary.main',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
              }}
            >
              🕐 Last 24 Hours
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              {pieChartData.every(entry => entry.value === 0) ? (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                  }}
                >
                  <Typography variant="body1" color="text.secondary">
                    No executions yet
                  </Typography>
                </Box>
              ) : (
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => entry.value > 0 ? `${entry.name}: ${entry.value}` : ''}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[entry.name.toLowerCase()]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              )}
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>

      {/* Recent Executions */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Recent Test Executions
        </Typography>
        <RecentExecutions executions={recentExecutions} />
      </Paper>
    </Container>
  );
};

export default Dashboard;
