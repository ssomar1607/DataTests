import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Button,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TableSortLabel,
  TextField,
  InputAdornment,
  Checkbox,
} from '@mui/material';
import {
  Add as AddIcon,
  PlayArrow as PlayIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Archive as ArchiveIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import {
  getTests,
  approveTest,
  rejectTest,
  archiveTest,
  deleteTest,
  executeTest,
} from '../services/api';
import { useAuth } from '../context/AuthContext';

const TestList = () => {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmDialog, setConfirmDialog] = useState({ open: false });
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [orderBy, setOrderBy] = useState('created_at');
  const [order, setOrder] = useState('desc');
  const [selectedTests, setSelectedTests] = useState([]);
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadTests();
  }, []);

  const loadTests = async () => {
    try {
      const response = await getTests();
      setTests(response.data);
    } catch (error) {
      console.error('Failed to load tests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action, testId) => {
    try {
      await action(testId);
      loadTests();
    } catch (error) {
      console.error('Action failed:', error);
      alert(error.response?.data?.detail || 'Action failed');
    }
  };

  const confirmAction = (action, testId, message) => {
    setConfirmDialog({
      open: true,
      message,
      onConfirm: () => {
        handleAction(action, testId);
        setConfirmDialog({ open: false });
      },
    });
  };

  const getStatusColor = (status) => {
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

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const sortTests = (tests) => {
    return tests.sort((a, b) => {
      let aValue = a[orderBy];
      let bValue = b[orderBy];

      // Handle dates
      if (orderBy === 'created_at') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }

      // Handle strings
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) {
        return order === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return order === 'asc' ? 1 : -1;
      }
      return 0;
    });
  };

  const filterTests = (tests) => {
    let filtered = tests;

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter((test) => test.status === statusFilter);
    }

    // Filter by category
    if (categoryFilter !== 'all') {
      filtered = filtered.filter((test) => test.category === categoryFilter);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(
        (test) =>
          test.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          test.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          test.id.toString().includes(searchQuery)
      );
    }

    // Filter by tag
    if (tagFilter) {
      filtered = filtered.filter((test) =>
        test.tags?.some((tag) =>
          tag.toLowerCase().includes(tagFilter.toLowerCase())
        )
      );
    }

    return filtered;
  };

  const filteredAndSortedTests = sortTests(filterTests([...tests]));

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelectedTests(filteredAndSortedTests.map((test) => test.id));
    } else {
      setSelectedTests([]);
    }
  };

  const handleSelectOne = (testId) => {
    setSelectedTests((prev) =>
      prev.includes(testId)
        ? prev.filter((id) => id !== testId)
        : [...prev, testId]
    );
  };

  const handleBulkAction = async (action, actionName) => {
    if (selectedTests.length === 0) return;

    setConfirmDialog({
      open: true,
      message: `Are you sure you want to ${actionName} ${selectedTests.length} test(s)?`,
      onConfirm: async () => {
        try {
          await Promise.all(selectedTests.map((testId) => action(testId)));
          setSelectedTests([]);
          loadTests();
        } catch (error) {
          console.error('Bulk action failed:', error);
          alert(error.response?.data?.detail || 'Bulk action failed');
        }
        setConfirmDialog({ open: false });
      },
    });
  };

  if (loading) return <Typography>Loading...</Typography>;

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography
          variant="h4"
          sx={{
            color: 'primary.main',
            fontWeight: 800,
          }}
        >
          🧪 Tests
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/tests/new')}
        >
          Create Test
        </Button>
      </Box>

      {/* Filters */}
      <Paper
        elevation={0}
        sx={{
          p: 3,
          mb: 3,
          background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.05) 0%, rgba(255, 23, 68, 0.05) 100%)',
          borderRadius: 3,
        }}
      >
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
          <FilterIcon sx={{ color: 'primary.main', fontSize: 28 }} />
          <TextField
            label="Search"
            variant="outlined"
            size="small"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, description, or ID"
            sx={{ minWidth: 300 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            label="Filter by Tag"
            variant="outlined"
            size="small"
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            placeholder="Search by tag"
            sx={{ minWidth: 200 }}
          />
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Status Filter</InputLabel>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              label="Status Filter"
            >
              <MenuItem value="all">All Status</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="approved">Approved</MenuItem>
              <MenuItem value="rejected">Rejected</MenuItem>
              <MenuItem value="archived">Archived</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Category Filter</InputLabel>
            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              label="Category Filter"
            >
              <MenuItem value="all">All Categories</MenuItem>
              <MenuItem value="Critical">Critical</MenuItem>
              <MenuItem value="Nightly">Nightly</MenuItem>
              <MenuItem value="Database">Database</MenuItem>
              <MenuItem value="API">API</MenuItem>
              <MenuItem value="Performance">Performance</MenuItem>
              <MenuItem value="Security">Security</MenuItem>
            </Select>
          </FormControl>
          <Typography variant="body2" color="text.secondary" sx={{ ml: 'auto' }}>
            Showing {filteredAndSortedTests.length} of {tests.length} tests
          </Typography>
        </Box>
      </Paper>

      {/* Bulk Actions */}
      {selectedTests.length > 0 && (
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 2,
            background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.1) 0%, rgba(255, 23, 68, 0.1) 100%)',
            border: '2px solid rgba(0, 229, 255, 0.3)',
            borderRadius: 2,
          }}
        >
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Typography variant="body1" sx={{ fontWeight: 600, color: 'primary.main' }}>
              {selectedTests.length} test(s) selected
            </Typography>
            {isAdmin && (
              <>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<ApproveIcon />}
                  onClick={() => handleBulkAction(approveTest, 'approve')}
                  sx={{ color: 'success.main', borderColor: 'success.main' }}
                >
                  Approve
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<RejectIcon />}
                  onClick={() => handleBulkAction(rejectTest, 'reject')}
                  sx={{ color: 'error.main', borderColor: 'error.main' }}
                >
                  Reject
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<ArchiveIcon />}
                  onClick={() => handleBulkAction(archiveTest, 'archive')}
                >
                  Archive
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<DeleteIcon />}
                  onClick={() => handleBulkAction(deleteTest, 'delete')}
                  color="error"
                >
                  Delete
                </Button>
              </>
            )}
            <Button
              variant="outlined"
              size="small"
              startIcon={<PlayIcon />}
              onClick={() => handleBulkAction(executeTest, 'execute')}
              sx={{ color: 'primary.main' }}
            >
              Execute
            </Button>
            <Button
              variant="text"
              size="small"
              onClick={() => setSelectedTests([])}
              sx={{ ml: 'auto' }}
            >
              Clear Selection
            </Button>
          </Box>
        </Paper>
      )}

      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          borderRadius: 3,
          overflow: 'hidden',
          background: 'linear-gradient(135deg, rgba(26, 31, 58, 0.98) 0%, rgba(15, 20, 40, 0.98) 100%)',
        }}
      >
        <Table>
          <TableHead sx={{ background: 'rgba(0, 229, 255, 0.05)' }}>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  indeterminate={
                    selectedTests.length > 0 &&
                    selectedTests.length < filteredAndSortedTests.length
                  }
                  checked={
                    filteredAndSortedTests.length > 0 &&
                    selectedTests.length === filteredAndSortedTests.length
                  }
                  onChange={handleSelectAll}
                  sx={{
                    color: 'primary.main',
                    '&.Mui-checked': {
                      color: 'primary.main',
                    },
                  }}
                />
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'id'}
                  direction={orderBy === 'id' ? order : 'asc'}
                  onClick={() => handleRequestSort('id')}
                >
                  ID
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'name'}
                  direction={orderBy === 'name' ? order : 'asc'}
                  onClick={() => handleRequestSort('name')}
                >
                  Name
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'status'}
                  direction={orderBy === 'status' ? order : 'asc'}
                  onClick={() => handleRequestSort('status')}
                >
                  Status
                </TableSortLabel>
              </TableCell>
              <TableCell>Tags</TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'schedule_enabled'}
                  direction={orderBy === 'schedule_enabled' ? order : 'asc'}
                  onClick={() => handleRequestSort('schedule_enabled')}
                >
                  Scheduled
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'created_at'}
                  direction={orderBy === 'created_at' ? order : 'asc'}
                  onClick={() => handleRequestSort('created_at')}
                >
                  Created At
                </TableSortLabel>
              </TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredAndSortedTests.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  <Typography variant="body2" color="text.secondary" sx={{ py: 4 }}>
                    No tests found matching your filters
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredAndSortedTests.map((test) => (
              <TableRow
                key={test.id}
                sx={{
                  borderLeft: '3px solid transparent',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderLeft: '3px solid #00e5ff',
                    background: 'linear-gradient(90deg, rgba(0, 229, 255, 0.1) 0%, transparent 100%)',
                    transform: 'translateX(4px)',
                  },
                }}
              >
                <TableCell padding="checkbox">
                  <Checkbox
                    checked={selectedTests.includes(test.id)}
                    onChange={() => handleSelectOne(test.id)}
                    sx={{
                      color: 'primary.main',
                      '&.Mui-checked': {
                        color: 'primary.main',
                      },
                    }}
                  />
                </TableCell>
                <TableCell>{test.id}</TableCell>
                <TableCell>{test.name}</TableCell>
                <TableCell>
                  <Chip
                    label={test.status}
                    color={getStatusColor(test.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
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
                      <Typography variant="caption" color="text.secondary">
                        -
                      </Typography>
                    )}
                  </Box>
                </TableCell>
                <TableCell>
                  {test.schedule_enabled ? 'Yes' : 'No'}
                </TableCell>
                <TableCell>
                  {format(new Date(test.created_at), 'PPpp')}
                </TableCell>
                <TableCell>
                  <IconButton
                    size="small"
                    onClick={() => navigate(`/tests/${test.id}`)}
                    title="View"
                  >
                    <ViewIcon />
                  </IconButton>

                  {['pending', 'rejected'].includes(test.status) && (
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => navigate(`/tests/${test.id}/edit`)}
                      title="Edit"
                    >
                      <EditIcon />
                    </IconButton>
                  )}

                  {test.status === 'approved' && (
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => handleAction(executeTest, test.id)}
                      title="Execute"
                    >
                      <PlayIcon />
                    </IconButton>
                  )}

                  {isAdmin && test.status === 'pending' && (
                    <>
                      <IconButton
                        size="small"
                        color="success"
                        onClick={() => handleAction(approveTest, test.id)}
                        title="Approve"
                      >
                        <ApproveIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleAction(rejectTest, test.id)}
                        title="Reject"
                      >
                        <RejectIcon />
                      </IconButton>
                    </>
                  )}

                  {isAdmin && test.status === 'approved' && (
                    <IconButton
                      size="small"
                      onClick={() => handleAction(archiveTest, test.id)}
                      title="Archive"
                    >
                      <ArchiveIcon />
                    </IconButton>
                  )}

                  {isAdmin && (
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() =>
                        confirmAction(
                          deleteTest,
                          test.id,
                          'Are you sure you want to delete this test?'
                        )
                      }
                      title="Delete"
                    >
                      <DeleteIcon />
                    </IconButton>
                  )}
                </TableCell>
              </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={confirmDialog.open} onClose={() => setConfirmDialog({ open: false })}>
        <DialogTitle>Confirm Action</DialogTitle>
        <DialogContent>{confirmDialog.message}</DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialog({ open: false })}>Cancel</Button>
          <Button onClick={confirmDialog.onConfirm} color="primary">
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default TestList;
