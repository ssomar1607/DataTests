import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Grid,
  Chip,
  Collapse,
  Alert,
  CircularProgress,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { createTest, getTest, updateTest, validateSQL, getDatabases } from '../services/api';

const conditionTypes = [
  { value: 'row_count_gt', label: 'Row Count Greater Than' },
  { value: 'row_count_lt', label: 'Row Count Less Than' },
  { value: 'row_count_eq', label: 'Row Count Equals' },
  { value: 'value_equals', label: 'Value Equals' },
  { value: 'value_contains', label: 'Value Contains' },
  { value: 'no_rows', label: 'No Rows' },
  { value: 'has_rows', label: 'Has Rows' },
];

const daysOfWeek = [
  { value: 0, label: 'Monday' },
  { value: 1, label: 'Tuesday' },
  { value: 2, label: 'Wednesday' },
  { value: 3, label: 'Thursday' },
  { value: 4, label: 'Friday' },
  { value: 5, label: 'Saturday' },
  { value: 6, label: 'Sunday' },
];

const TestForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(isEditMode);
  const [databases, setDatabases] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    sql_query: '',
    condition_type: 'has_rows',
    condition_value: '',
    tags: [],
    category: '',
    database_id: null,
    schedule_enabled: false,
    schedule_days: [],
    schedule_hours: [],
    schedule_minutes: [],
    trigger_on_success: [],
    trigger_on_failure: [],
  });
  const [tagInput, setTagInput] = useState('');
  const [emailOnSuccess, setEmailOnSuccess] = useState('');
  const [emailOnFailure, setEmailOnFailure] = useState('');
  const [sqlValidation, setSqlValidation] = useState({
    checked: false,
    isValid: false,
    message: '',
    warnings: [],
    loading: false,
  });

  // Load databases
  useEffect(() => {
    loadDatabases();
  }, []);

  // Load test data if in edit mode
  useEffect(() => {
    if (isEditMode) {
      loadTest();
    }
  }, [id]);

  const loadDatabases = async () => {
    try {
      const response = await getDatabases();
      setDatabases(response.data.filter(db => db.is_active));
    } catch (error) {
      console.error('Failed to load databases:', error);
    }
  };

  const loadTest = async () => {
    try {
      const response = await getTest(id);
      const test = response.data;

      // Extract email triggers
      const successEmail = test.trigger_on_success?.find(t => t.type === 'email');
      const failureEmail = test.trigger_on_failure?.find(t => t.type === 'email');

      setFormData({
        name: test.name,
        description: test.description || '',
        sql_query: test.sql_query,
        condition_type: test.condition_type,
        condition_value: test.condition_value || '',
        tags: test.tags || [],
        category: test.category || '',
        database_id: test.database_id || null,
        schedule_enabled: test.schedule_enabled,
        schedule_days: test.schedule_config?.days || [],
        schedule_hours: test.schedule_config?.hours || [],
        schedule_minutes: test.schedule_config?.minutes || [],
        trigger_on_success: test.trigger_on_success || [],
        trigger_on_failure: test.trigger_on_failure || [],
      });

      if (successEmail) {
        setEmailOnSuccess(successEmail.config.recipients || '');
      }
      if (failureEmail) {
        setEmailOnFailure(failureEmail.config.recipients || '');
      }
    } catch (error) {
      console.error('Failed to load test:', error);
      alert('Failed to load test');
      navigate('/tests');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Build triggers
      const triggers_on_success = [];
      const triggers_on_failure = [];

      if (emailOnSuccess.trim()) {
        triggers_on_success.push({
          type: 'email',
          config: {
            recipients: emailOnSuccess.trim(),
            subject: `Test "${formData.name}" succeeded`,
            body: 'The test condition was met successfully.',
          },
        });
      }

      if (emailOnFailure.trim()) {
        triggers_on_failure.push({
          type: 'email',
          config: {
            recipients: emailOnFailure.trim(),
            subject: `Test "${formData.name}" failed`,
            body: 'The test condition was not met.',
          },
        });
      }

      const payload = {
        ...formData,
        schedule_config: formData.schedule_enabled ? {
          days: formData.schedule_days,
          hours: formData.schedule_hours,
          minutes: formData.schedule_minutes,
        } : null,
        trigger_on_success: triggers_on_success.length > 0 ? triggers_on_success : null,
        trigger_on_failure: triggers_on_failure.length > 0 ? triggers_on_failure : null,
      };

      // Remove temporary fields
      delete payload.schedule_days;
      delete payload.schedule_hours;
      delete payload.schedule_minutes;

      if (isEditMode) {
        await updateTest(id, payload);
      } else {
        await createTest(payload);
      }
      navigate('/tests');
    } catch (error) {
      console.error(`Failed to ${isEditMode ? 'update' : 'create'} test:`, error);
      alert(error.response?.data?.detail || `Failed to ${isEditMode ? 'update' : 'create'} test`);
    }
  };

  const handleChange = (field) => (event) => {
    const value =
      event.target.type === 'checkbox'
        ? event.target.checked
        : event.target.value;
    setFormData({ ...formData, [field]: value });

    // Reset SQL validation when query changes
    if (field === 'sql_query') {
      setSqlValidation({ checked: false, isValid: false, message: '', warnings: [], loading: false });
    }
  };

  const handleValidateSQL = async () => {
    if (!formData.sql_query.trim()) {
      setSqlValidation({
        checked: true,
        isValid: false,
        message: 'Please enter a SQL query',
        warnings: [],
        loading: false,
      });
      return;
    }

    setSqlValidation({ ...sqlValidation, loading: true });

    try {
      const response = await validateSQL(formData.sql_query);
      setSqlValidation({
        checked: true,
        isValid: response.data.is_valid,
        message: response.data.message,
        warnings: response.data.warnings || [],
        loading: false,
      });
    } catch (error) {
      setSqlValidation({
        checked: true,
        isValid: false,
        message: 'Failed to validate SQL',
        warnings: [],
        loading: false,
      });
    }
  };

  // Auto-validate SQL when user stops typing
  useEffect(() => {
    if (!formData.sql_query.trim()) return;

    const timer = setTimeout(() => {
      handleValidateSQL();
    }, 1500);

    return () => clearTimeout(timer);
  }, [formData.sql_query]);

  const toggleDay = (day) => {
    const days = [...formData.schedule_days];
    const index = days.indexOf(day);
    if (index > -1) {
      days.splice(index, 1);
    } else {
      days.push(day);
    }
    setFormData({ ...formData, schedule_days: days.sort() });
  };

  const toggleHour = (hour) => {
    const hours = [...formData.schedule_hours];
    const index = hours.indexOf(hour);
    if (index > -1) {
      hours.splice(index, 1);
    } else {
      hours.push(hour);
    }
    setFormData({ ...formData, schedule_hours: hours.sort((a, b) => a - b) });
  };

  const toggleMinute = (minute) => {
    const minutes = [...formData.schedule_minutes];
    const index = minutes.indexOf(minute);
    if (index > -1) {
      minutes.splice(index, 1);
    } else {
      minutes.push(minute);
    }
    setFormData({ ...formData, schedule_minutes: minutes.sort((a, b) => a - b) });
  };

  const selectAllHours = () => {
    setFormData({ ...formData, schedule_hours: Array.from({ length: 24 }, (_, i) => i) });
  };

  const clearAllHours = () => {
    setFormData({ ...formData, schedule_hours: [] });
  };

  const selectBusinessHours = () => {
    setFormData({ ...formData, schedule_hours: [9, 10, 11, 12, 13, 14, 15, 16, 17] });
  };

  const selectAllMinutes = () => {
    setFormData({ ...formData, schedule_minutes: [0, 15, 30, 45] });
  };

  const clearAllMinutes = () => {
    setFormData({ ...formData, schedule_minutes: [] });
  };

  const selectWeekdays = () => {
    setFormData({ ...formData, schedule_days: [0, 1, 2, 3, 4] });
  };

  const selectWeekend = () => {
    setFormData({ ...formData, schedule_days: [5, 6] });
  };

  const selectAllDays = () => {
    setFormData({ ...formData, schedule_days: [0, 1, 2, 3, 4, 5, 6] });
  };

  const clearAllDays = () => {
    setFormData({ ...formData, schedule_days: [] });
  };

  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (tag && !formData.tags.includes(tag)) {
      setFormData({ ...formData, tags: [...formData.tags, tag] });
      setTagInput('');
    }
  };

  const handleDeleteTag = (tagToDelete) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter((tag) => tag !== tagToDelete),
    });
  };

  const handleTagInputKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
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
        <Typography
          variant="h4"
          gutterBottom
          sx={{
            background: 'linear-gradient(135deg, #00e5ff 0%, #ff1744 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontWeight: 800,
            mb: 3,
          }}
        >
          {isEditMode ? 'Edit Test' : 'Create New Test'}
        </Typography>

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Test Name"
            value={formData.name}
            onChange={handleChange('name')}
            margin="normal"
            required
          />

          <TextField
            fullWidth
            label="Description"
            value={formData.description}
            onChange={handleChange('description')}
            margin="normal"
            multiline
            rows={2}
          />

          {/* Category */}
          <FormControl fullWidth margin="normal">
            <InputLabel>Category</InputLabel>
            <Select
              value={formData.category}
              onChange={handleChange('category')}
              label="Category"
            >
              <MenuItem value="">None</MenuItem>
              <MenuItem value="Critical">Critical</MenuItem>
              <MenuItem value="Nightly">Nightly</MenuItem>
              <MenuItem value="Database">Database</MenuItem>
              <MenuItem value="API">API</MenuItem>
              <MenuItem value="Performance">Performance</MenuItem>
              <MenuItem value="Security">Security</MenuItem>
            </Select>
          </FormControl>

          {/* Database Selector */}
          <FormControl fullWidth margin="normal">
            <InputLabel>Database</InputLabel>
            <Select
              value={formData.database_id || ''}
              onChange={handleChange('database_id')}
              label="Database"
            >
              <MenuItem value="">None</MenuItem>
              {databases.map((db) => (
                <MenuItem key={db.id} value={db.id}>
                  {db.name} ({db.type})
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Tags Input */}
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Tags
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Add a tag (e.g., critical, daily, reports)"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={handleTagInputKeyPress}
              />
              <Button variant="outlined" onClick={handleAddTag}>
                Add
              </Button>
            </Box>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
              {formData.tags.map((tag) => (
                <Chip
                  key={tag}
                  label={tag}
                  onDelete={() => handleDeleteTag(tag)}
                  color="primary"
                  variant="outlined"
                />
              ))}
            </Box>
          </Box>

          <Box sx={{ position: 'relative' }}>
            <TextField
              fullWidth
              label="SQL Query"
              value={formData.sql_query}
              onChange={handleChange('sql_query')}
              margin="normal"
              multiline
              rows={6}
              required
              helperText="Enter the SQL query to check data consistency"
              error={sqlValidation.checked && !sqlValidation.isValid}
            />
            <Box sx={{ position: 'absolute', top: 16, right: 8 }}>
              {sqlValidation.loading ? (
                <CircularProgress size={20} />
              ) : sqlValidation.checked ? (
                sqlValidation.isValid ? (
                  <Tooltip title="SQL syntax is valid">
                    <CheckIcon color="success" />
                  </Tooltip>
                ) : (
                  <Tooltip title={sqlValidation.message}>
                    <ErrorIcon color="error" />
                  </Tooltip>
                )
              ) : null}
              <Tooltip title="Validate SQL">
                <IconButton size="small" onClick={handleValidateSQL}>
                  <RefreshIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          {/* Validation Messages */}
          {sqlValidation.checked && (
            <Box sx={{ mt: 1 }}>
              {!sqlValidation.isValid ? (
                <Alert severity="error" sx={{ mb: 1 }}>
                  {sqlValidation.message}
                </Alert>
              ) : (
                <Alert severity="success" sx={{ mb: 1 }}>
                  {sqlValidation.message}
                </Alert>
              )}

              {sqlValidation.warnings.length > 0 && (
                <Alert severity="warning" sx={{ mb: 1 }}>
                  <Typography variant="body2" fontWeight="bold">
                    Warnings:
                  </Typography>
                  {sqlValidation.warnings.map((warning, index) => (
                    <Typography key={index} variant="body2">
                      • {warning}
                    </Typography>
                  ))}
                </Alert>
              )}
            </Box>
          )}

          <FormControl fullWidth margin="normal">
            <InputLabel>Condition Type</InputLabel>
            <Select
              value={formData.condition_type}
              onChange={handleChange('condition_type')}
              label="Condition Type"
            >
              {conditionTypes.map((type) => (
                <MenuItem key={type.value} value={type.value}>
                  {type.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {!['no_rows', 'has_rows'].includes(formData.condition_type) && (
            <TextField
              fullWidth
              label="Condition Value"
              value={formData.condition_value}
              onChange={handleChange('condition_value')}
              margin="normal"
              required
              helperText="The value to compare against"
            />
          )}

          <FormControlLabel
            control={
              <Switch
                checked={formData.schedule_enabled}
                onChange={handleChange('schedule_enabled')}
              />
            }
            label="Enable Scheduling"
            sx={{ mt: 2 }}
          />

          <Collapse in={formData.schedule_enabled}>
            <Box
              sx={{
                mt: 2,
                p: 3,
                borderRadius: 2,
                background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.05) 0%, rgba(255, 23, 68, 0.05) 100%)',
                border: '2px solid rgba(0, 229, 255, 0.3)',
                boxShadow: '0 8px 24px 0 rgba(0, 229, 255, 0.1)',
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
                  fontSize: '0.95rem',
                }}
              >
                ⚡ Schedule Configuration
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Select when you want this test to run. You can choose specific days, hours, and minutes.
              </Typography>

              {/* Days Selection */}
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="subtitle2" fontWeight="bold">
                    Days of Week
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button size="small" onClick={selectWeekdays}>Weekdays</Button>
                    <Button size="small" onClick={selectWeekend}>Weekend</Button>
                    <Button size="small" onClick={selectAllDays}>All</Button>
                    <Button size="small" onClick={clearAllDays}>Clear</Button>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {daysOfWeek.map((day) => (
                    <Chip
                      key={day.value}
                      label={day.label}
                      onClick={() => toggleDay(day.value)}
                      color={formData.schedule_days.includes(day.value) ? 'primary' : 'default'}
                      variant={formData.schedule_days.includes(day.value) ? 'filled' : 'outlined'}
                      sx={{ cursor: 'pointer' }}
                    />
                  ))}
                </Box>
              </Box>

              {/* Hours Selection */}
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="subtitle2" fontWeight="bold">
                    Hours (0-23)
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button size="small" onClick={selectBusinessHours}>Business (9-17)</Button>
                    <Button size="small" onClick={selectAllHours}>All</Button>
                    <Button size="small" onClick={clearAllHours}>Clear</Button>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                  {Array.from({ length: 24 }, (_, i) => i).map((hour) => (
                    <Chip
                      key={hour}
                      label={hour.toString().padStart(2, '0')}
                      size="small"
                      onClick={() => toggleHour(hour)}
                      color={formData.schedule_hours.includes(hour) ? 'primary' : 'default'}
                      variant={formData.schedule_hours.includes(hour) ? 'filled' : 'outlined'}
                      sx={{ cursor: 'pointer', minWidth: 40 }}
                    />
                  ))}
                </Box>
              </Box>

              {/* Minutes Selection */}
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="subtitle2" fontWeight="bold">
                    Minutes (0-59)
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button size="small" onClick={selectAllMinutes}>Every 15 min</Button>
                    <Button size="small" onClick={clearAllMinutes}>Clear</Button>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                  {Array.from({ length: 12 }, (_, i) => i * 5).map((minute) => (
                    <Chip
                      key={minute}
                      label={minute.toString().padStart(2, '0')}
                      size="small"
                      onClick={() => toggleMinute(minute)}
                      color={formData.schedule_minutes.includes(minute) ? 'primary' : 'default'}
                      variant={formData.schedule_minutes.includes(minute) ? 'filled' : 'outlined'}
                      sx={{ cursor: 'pointer', minWidth: 40 }}
                    />
                  ))}
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  Select minutes in 5-minute intervals (0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55)
                </Typography>
              </Box>

              {/* Preview */}
              {formData.schedule_days.length > 0 && formData.schedule_hours.length > 0 && formData.schedule_minutes.length > 0 && (
                <Box
                  sx={{
                    mt: 3,
                    p: 2,
                    borderRadius: 2,
                    background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.2) 0%, rgba(0, 255, 136, 0.2) 100%)',
                    border: '2px solid rgba(0, 229, 255, 0.5)',
                    boxShadow: '0 0 20px rgba(0, 229, 255, 0.3)',
                  }}
                >
                  <Typography variant="body2" fontWeight="bold" sx={{ color: '#00e5ff' }}>
                    📅 Schedule Preview:
                  </Typography>
                  <Typography variant="body2" color="primary.dark">
                    Test will run on: <strong>{formData.schedule_days.map(d => daysOfWeek[d].label).join(', ')}</strong>
                  </Typography>
                  <Typography variant="body2" color="primary.dark">
                    At hours: <strong>{formData.schedule_hours.map(h => h.toString().padStart(2, '0')).join(', ')}</strong>
                  </Typography>
                  <Typography variant="body2" color="primary.dark">
                    At minutes: <strong>{formData.schedule_minutes.map(m => m.toString().padStart(2, '0')).join(', ')}</strong>
                  </Typography>
                  <Typography variant="caption" color="primary.dark" sx={{ mt: 1, display: 'block' }}>
                    Example: {formData.schedule_days.length > 0 && formData.schedule_hours.length > 0 && formData.schedule_minutes.length > 0 &&
                      `${daysOfWeek[formData.schedule_days[0]].label} at ${formData.schedule_hours[0].toString().padStart(2, '0')}:${formData.schedule_minutes[0].toString().padStart(2, '0')}`
                    }
                  </Typography>
                </Box>
              )}
            </Box>
          </Collapse>

          {/* Email Notifications */}
          <Box
            sx={{
              mt: 3,
              p: 3,
              borderRadius: 2,
              background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.05) 0%, rgba(255, 23, 68, 0.05) 100%)',
              border: '2px solid rgba(0, 229, 255, 0.3)',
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
                fontSize: '0.95rem',
              }}
            >
              📧 Email Notifications
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Send email alerts when test conditions succeed or fail (separate multiple emails with commas)
            </Typography>

            <TextField
              fullWidth
              label="Email on Success"
              value={emailOnSuccess}
              onChange={(e) => setEmailOnSuccess(e.target.value)}
              margin="normal"
              placeholder="user@example.com, team@example.com"
              helperText="Comma-separated email addresses to notify when test succeeds"
            />

            <TextField
              fullWidth
              label="Email on Failure"
              value={emailOnFailure}
              onChange={(e) => setEmailOnFailure(e.target.value)}
              margin="normal"
              placeholder="alerts@example.com, admin@example.com"
              helperText="Comma-separated email addresses to notify when test fails"
            />
          </Box>

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              type="submit"
              size="large"
            >
              {isEditMode ? 'Update Test' : 'Create Test'}
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate('/tests')}
              size="large"
            >
              Cancel
            </Button>
          </Box>
        </form>
      </Paper>
    </Container>
  );
};

export default TestForm;
