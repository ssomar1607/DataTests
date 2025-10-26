import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Tabs,
  Tab,
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Settings as SettingsIcon,
  CheckCircle as TestIcon,
} from '@mui/icons-material';
import {
  getDatabases,
  createDatabase,
  updateDatabase,
  deleteDatabase,
  testDatabaseConnection,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../services/api';

const Admin = () => {
  const [tabValue, setTabValue] = useState(0);
  const [databases, setDatabases] = useState([]);
  const [categories, setCategories] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState(''); // 'database' or 'category'
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [dbRes, catRes] = await Promise.all([getDatabases(), getCategories()]);
      setDatabases(dbRes.data);
      setCategories(catRes.data);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const handleOpenDialog = (type, item = null) => {
    setDialogType(type);
    setEditingItem(item);
    if (type === 'database') {
      setFormData(
        item || {
          name: '',
          type: 'postgresql',
          host: '',
          port: 5432,
          username: '',
          password: '',
          database_name: '',
          is_active: true,
        }
      );
    } else {
      setFormData(item || { name: '', description: '', color: '#00e5ff' });
    }
    setDialogOpen(true);
    setTestResult(null);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingItem(null);
    setFormData({});
    setTestResult(null);
  };

  const handleSave = async () => {
    try {
      if (dialogType === 'database') {
        if (editingItem) {
          await updateDatabase(editingItem.id, formData);
        } else {
          await createDatabase(formData);
        }
      } else {
        if (editingItem) {
          await updateCategory(editingItem.id, formData);
        } else {
          await createCategory(formData);
        }
      }
      await loadData();
      handleCloseDialog();
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to save');
    }
  };

  const handleDelete = async (type, id) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      if (type === 'database') {
        await deleteDatabase(id);
      } else {
        await deleteCategory(id);
      }
      await loadData();
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to delete');
    }
  };

  const handleTestConnection = async () => {
    if (!editingItem?.id) {
      alert('Please save the database first before testing');
      return;
    }
    try {
      const res = await testDatabaseConnection(editingItem.id);
      setTestResult(res.data);
    } catch (error) {
      setTestResult({ success: false, message: error.message });
    }
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Typography
        variant="h4"
        sx={{ color: 'primary.main', fontWeight: 800, mb: 3 }}
      >
        ⚙️ Admin Panel
      </Typography>

      <Paper elevation={0} sx={{ p: 3, borderRadius: 3 }}>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab label="📊 Databases" />
          <Tab label="🏷️ Categories" />
        </Tabs>

        {/* Databases Tab */}
        {tabValue === 0 && (
          <Box sx={{ mt: 3 }}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenDialog('database')}
              sx={{ mb: 2 }}
            >
              Add Database
            </Button>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Host</TableCell>
                    <TableCell>Database</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {databases.map((db) => (
                    <TableRow key={db.id}>
                      <TableCell>{db.name}</TableCell>
                      <TableCell>{db.type}</TableCell>
                      <TableCell>{db.host || '-'}</TableCell>
                      <TableCell>{db.database_name || '-'}</TableCell>
                      <TableCell>
                        <Chip
                          label={db.is_active ? 'Active' : 'Inactive'}
                          color={db.is_active ? 'success' : 'default'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton size="small" onClick={() => handleOpenDialog('database', db)}>
                          <EditIcon />
                        </IconButton>
                        <IconButton size="small" onClick={() => handleDelete('database', db.id)}>
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {/* Categories Tab */}
        {tabValue === 1 && (
          <Box sx={{ mt: 3 }}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenDialog('category')}
              sx={{ mb: 2 }}
            >
              Add Category
            </Button>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell>Color</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {categories.map((cat) => (
                    <TableRow key={cat.id}>
                      <TableCell>{cat.name}</TableCell>
                      <TableCell>{cat.description || '-'}</TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box
                            sx={{
                              width: 24,
                              height: 24,
                              backgroundColor: cat.color,
                              borderRadius: 1,
                            }}
                          />
                          {cat.color}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <IconButton size="small" onClick={() => handleOpenDialog('category', cat)}>
                          <EditIcon />
                        </IconButton>
                        <IconButton size="small" onClick={() => handleDelete('category', cat.id)}>
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}
      </Paper>

      {/* Dialog for adding/editing */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingItem ? 'Edit' : 'Add'} {dialogType === 'database' ? 'Database' : 'Category'}
        </DialogTitle>
        <DialogContent>
          {dialogType === 'database' ? (
            <>
              <TextField
                fullWidth
                label="Name"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                margin="normal"
              />
              <FormControl fullWidth margin="normal">
                <InputLabel>Type</InputLabel>
                <Select
                  value={formData.type || 'postgresql'}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  <MenuItem value="postgresql">PostgreSQL</MenuItem>
                  <MenuItem value="mysql">MySQL</MenuItem>
                  <MenuItem value="sqlite">SQLite</MenuItem>
                  <MenuItem value="mssql">MS SQL Server</MenuItem>
                  <MenuItem value="odbc">ODBC</MenuItem>
                </Select>
              </FormControl>
              {formData.type !== 'sqlite' && formData.type !== 'odbc' && (
                <>
                  <TextField
                    fullWidth
                    label="Host"
                    value={formData.host || ''}
                    onChange={(e) => setFormData({ ...formData, host: e.target.value })}
                    margin="normal"
                  />
                  <TextField
                    fullWidth
                    label="Port"
                    type="number"
                    value={formData.port || ''}
                    onChange={(e) => setFormData({ ...formData, port: parseInt(e.target.value) })}
                    margin="normal"
                  />
                </>
              )}
              {formData.type !== 'sqlite' && (
                <>
                  <TextField
                    fullWidth
                    label="Username"
                    value={formData.username || ''}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    margin="normal"
                  />
                  <TextField
                    fullWidth
                    label="Password"
                    type="password"
                    value={formData.password || ''}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    margin="normal"
                  />
                </>
              )}
              <TextField
                fullWidth
                label={formData.type === 'odbc' ? 'DSN (Data Source Name)' : 'Database Name'}
                value={formData.database_name || ''}
                onChange={(e) => setFormData({ ...formData, database_name: e.target.value })}
                margin="normal"
                helperText={formData.type === 'odbc' ? 'Enter the ODBC Data Source Name configured on your system' : ''}
              />
              {editingItem && (
                <>
                  <Button
                    variant="outlined"
                    startIcon={<TestIcon />}
                    onClick={handleTestConnection}
                    sx={{ mt: 2 }}
                  >
                    Test Connection
                  </Button>
                  {testResult && (
                    <Alert severity={testResult.success ? 'success' : 'error'} sx={{ mt: 2 }}>
                      {testResult.message}
                    </Alert>
                  )}
                </>
              )}
            </>
          ) : (
            <>
              <TextField
                fullWidth
                label="Name"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                margin="normal"
              />
              <TextField
                fullWidth
                label="Description"
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                margin="normal"
                multiline
                rows={2}
              />
              <TextField
                fullWidth
                label="Color (Hex)"
                value={formData.color || ''}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                margin="normal"
                placeholder="#00e5ff"
              />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Admin;
