import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  FormControlLabel,
  Switch,
  Autocomplete,
  Grid,
  Paper,
  Fade,
  Skeleton,
  IconButton,
  Tooltip,
  Divider,
} from '@mui/material';
import { 
  Save as SaveIcon, 
  Cancel as CancelIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Schedule as ScheduleIcon,
  Notifications as NotificationsIcon,
  People as PeopleIcon,
  Security as SecurityIcon,
} from '@mui/icons-material';
import { CreateAlertDto, AlertSeverity, DeliveryType, TargetType, Team, User } from '../types';
import apiService from '../services/api';

const CreateAlertPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [teams, setTeams] = useState<Team[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  
  const [formData, setFormData] = useState<CreateAlertDto>({
    title: '',
    message: '',
    severity: AlertSeverity.INFO,
    deliveryType: DeliveryType.IN_APP,
    reminderFrequency: 120, // 2 hours in minutes
    startTime: new Date().toISOString().slice(0, 16), // Format for datetime-local input
    expiryTime: '',
    targets: [{ type: TargetType.ORGANIZATION, id: '' }],
  });

  const [targets, setTargets] = useState<{ type: TargetType; id: string; label: string }[]>([
    { type: TargetType.ORGANIZATION, id: '', label: 'Entire Organization' }
  ]);

  useEffect(() => {
    fetchTeamsAndUsers();
  }, []);

  const fetchTeamsAndUsers = async () => {
    try {
      const [teamsResponse, usersResponse] = await Promise.all([
        apiService.getTeams(),
        apiService.getUsers(),
      ]);

      if (teamsResponse.success && teamsResponse.data) {
        setTeams(teamsResponse.data);
      }
      if (usersResponse.success && usersResponse.data) {
        setUsers(usersResponse.data);
      }
    } catch (err) {
      console.error('Failed to fetch teams and users:', err);
    }
  };

  const handleInputChange = (field: keyof CreateAlertDto, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleTargetChange = (index: number, field: 'type' | 'id', value: any) => {
    const newTargets = [...targets];
    newTargets[index] = { ...newTargets[index], [field]: value };
    
    if (field === 'type') {
      newTargets[index].id = '';
      newTargets[index].label = getTargetLabel(newTargets[index].type, '');
    } else {
      newTargets[index].label = getTargetLabel(newTargets[index].type, value);
    }
    
    setTargets(newTargets);
    setFormData(prev => ({
      ...prev,
      targets: newTargets.map(t => ({ type: t.type, id: t.id })),
    }));
  };

  const getTargetLabel = (type: TargetType, id: string): string => {
    if (type === TargetType.ORGANIZATION) {
      return 'Entire Organization';
    }
    if (type === TargetType.TEAM) {
      const team = teams.find(t => t.id === id);
      return team ? team.name : 'Select Team';
    }
    if (type === TargetType.USER) {
      const user = users.find(u => u.id === id);
      return user ? user.name : 'Select User';
    }
    return '';
  };

  const addTarget = () => {
    setTargets(prev => [...prev, { type: TargetType.ORGANIZATION, id: '', label: 'Entire Organization' }]);
  };

  const removeTarget = (index: number) => {
    if (targets.length > 1) {
      const newTargets = targets.filter((_, i) => i !== index);
      setTargets(newTargets);
      setFormData(prev => ({
        ...prev,
        targets: newTargets.map(t => ({ type: t.type, id: t.id })),
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted!', formData);
    setLoading(true);
    setError('');

    try {
      // Validate required fields
      if (!formData.title.trim()) {
        setError('Alert title is required');
        setLoading(false);
        return;
      }
      if (!formData.message.trim()) {
        setError('Alert message is required');
        setLoading(false);
        return;
      }
      if (!formData.startTime) {
        setError('Start time is required');
        setLoading(false);
        return;
      }

      // Convert string dates to Date objects for the backend
      const alertData = {
        ...formData,
        startTime: new Date(formData.startTime).toISOString(),
        expiryTime: formData.expiryTime ? new Date(formData.expiryTime).toISOString() : undefined,
      };

      console.log('Sending alert data:', alertData);
      const response = await apiService.createAlert(alertData);
      console.log('API response:', response);
      
      if (response.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/alerts');
        }, 2000);
      } else {
        setError(response.error || 'Failed to create alert');
      }
    } catch (err) {
      console.error('Create alert error:', err);
      setError('Error creating alert. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/alerts');
  };

  if (success) {
    return (
      <Fade in={true} timeout={500}>
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <Box sx={{ 
            width: 80, 
            height: 80, 
            borderRadius: '50%', 
            bgcolor: 'success.50', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            mx: 'auto',
            mb: 3
          }}>
            <SaveIcon sx={{ fontSize: 40, color: 'success.main' }} />
          </Box>
          <Typography variant="h5" color="success.main" gutterBottom>
            Alert Created Successfully! 🎉
          </Typography>
          <Typography color="text.secondary">
            Redirecting to alerts page...
          </Typography>
        </Box>
      </Fade>
    );
  }

  return (
    <Fade in={true} timeout={500}>
      <Box>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            Create New Alert
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Create a new alert to notify users, teams, or the entire organization.
          </Typography>
        </Box>

        {error && (
          <Alert 
            severity="error" 
            sx={{ 
              mb: 3,
              borderRadius: 2,
              '& .MuiAlert-message': { width: '100%' }
            }}
            action={
              <Button color="inherit" size="small" onClick={() => setError('')}>
                Dismiss
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {/* Main Form */}
        <Box component="form" onSubmit={handleSubmit}>
          {/* Alert Details */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <NotificationsIcon sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h6" fontWeight={600}>
                  Alert Details
                </Typography>
              </Box>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Alert Title"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    required
                    placeholder="Enter a descriptive title for your alert"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth required>
                    <InputLabel>Severity</InputLabel>
                    <Select
                      value={formData.severity}
                      label="Severity"
                      onChange={(e) => handleInputChange('severity', e.target.value)}
                    >
                      <MenuItem value={AlertSeverity.INFO}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: 'info.main', mr: 1 }} />
                          Info
                        </Box>
                      </MenuItem>
                      <MenuItem value={AlertSeverity.WARNING}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: 'warning.main', mr: 1 }} />
                          Warning
                        </Box>
                      </MenuItem>
                      <MenuItem value={AlertSeverity.CRITICAL}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: 'error.main', mr: 1 }} />
                          Critical
                        </Box>
                      </MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Message"
                    multiline
                    rows={4}
                    value={formData.message}
                    onChange={(e) => handleInputChange('message', e.target.value)}
                    required
                    placeholder="Describe the alert details and any actions required"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Delivery Settings */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <ScheduleIcon sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h6" fontWeight={600}>
                  Delivery Settings
                </Typography>
              </Box>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <FormControl fullWidth>
                    <InputLabel>Delivery Type</InputLabel>
                    <Select
                      value={formData.deliveryType}
                      label="Delivery Type"
                      onChange={(e) => handleInputChange('deliveryType', e.target.value)}
                    >
                      <MenuItem value={DeliveryType.IN_APP}>In-App Notification</MenuItem>
                      <MenuItem value={DeliveryType.EMAIL}>Email</MenuItem>
                      <MenuItem value={DeliveryType.SMS}>SMS</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Reminder Frequency (minutes)"
                    type="number"
                    value={formData.reminderFrequency}
                    onChange={(e) => handleInputChange('reminderFrequency', parseInt(e.target.value))}
                    inputProps={{ min: 1, max: 1440 }}
                    helperText="How often to remind users (1-1440 minutes)"
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Start Time"
                    type="datetime-local"
                    value={formData.startTime}
                    onChange={(e) => handleInputChange('startTime', e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Expiry Time (Optional)"
                    type="datetime-local"
                    value={formData.expiryTime}
                    onChange={(e) => handleInputChange('expiryTime', e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    helperText="Leave empty for no expiry"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Target Audience */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <PeopleIcon sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h6" fontWeight={600}>
                  Target Audience
                </Typography>
              </Box>
            
              {targets.map((target, index) => (
                <Paper key={index} sx={{ p: 2, mb: 2, border: '1px solid', borderColor: 'grey.200' }}>
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                    <FormControl sx={{ minWidth: 150 }}>
                      <InputLabel>Target Type</InputLabel>
                      <Select
                        value={target.type}
                        label="Target Type"
                        onChange={(e) => handleTargetChange(index, 'type', e.target.value)}
                      >
                        <MenuItem value={TargetType.ORGANIZATION}>Organization</MenuItem>
                        <MenuItem value={TargetType.TEAM}>Team</MenuItem>
                        <MenuItem value={TargetType.USER}>User</MenuItem>
                      </Select>
                    </FormControl>

                    {target.type === TargetType.TEAM && (
                      <FormControl sx={{ minWidth: 200 }}>
                        <InputLabel>Team</InputLabel>
                        <Select
                          value={target.id}
                          label="Team"
                          onChange={(e) => handleTargetChange(index, 'id', e.target.value)}
                        >
                          {teams.map(team => (
                            <MenuItem key={team.id} value={team.id}>
                              {team.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )}

                    {target.type === TargetType.USER && (
                      <FormControl sx={{ minWidth: 200 }}>
                        <InputLabel>User</InputLabel>
                        <Select
                          value={target.id}
                          label="User"
                          onChange={(e) => handleTargetChange(index, 'id', e.target.value)}
                        >
                          {users.map(user => (
                            <MenuItem key={user.id} value={user.id}>
                              {user.name} ({user.email})
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )}

                    {target.type === TargetType.ORGANIZATION && (
                      <Chip 
                        label="Entire Organization" 
                        color="primary" 
                        icon={<SecurityIcon />}
                        sx={{ fontWeight: 500 }}
                      />
                    )}

                    {targets.length > 1 && (
                      <Tooltip title="Remove target">
                        <IconButton
                          color="error"
                          onClick={() => removeTarget(index)}
                          size="small"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Box>
                </Paper>
              ))}
              
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={addTarget}
                sx={{ mb: 2 }}
              >
                Add Target
              </Button>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button
                  variant="outlined"
                  startIcon={<CancelIcon />}
                  onClick={handleCancel}
                  disabled={loading}
                  size="large"
                  sx={{ 
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: 500
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                  disabled={loading}
                  size="large"
                  onClick={() => {
                    console.log('Create Alert button clicked');
                    console.log('Current form data:', formData);
                    console.log('Current targets:', targets);
                  }}
                  sx={{ 
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: 500
                  }}
                >
                  {loading ? 'Creating Alert...' : 'Create Alert'}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Fade>
  );
};

export default CreateAlertPage;