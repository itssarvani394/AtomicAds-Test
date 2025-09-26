import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Alert,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  InputAdornment,
  IconButton,
  Grid,
  Paper,
  Fade,
  Skeleton,
  Tooltip,
  Badge,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Error as CriticalIcon,
  Snooze as SnoozeIcon,
  CheckCircle as CheckCircleIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Refresh as RefreshIcon,
  Clear as ClearIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';
import { Alert as AlertType, AlertSeverity, AlertStatus } from '../types';
import apiService from '../services/api';

const AlertsPage: React.FC = () => {
  const [alerts, setAlerts] = useState<AlertType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<AlertSeverity | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'READ' | 'UNREAD' | 'SNOOZED'>('ALL');

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const response = await apiService.getUserAlerts();
      if (response.success && response.data) {
        setAlerts(response.data);
      } else {
        setError('Failed to fetch alerts');
      }
    } catch (err) {
      setError('Error loading alerts');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityIcon = (severity: AlertSeverity) => {
    switch (severity) {
      case AlertSeverity.CRITICAL:
        return <CriticalIcon color="error" />;
      case AlertSeverity.WARNING:
        return <WarningIcon color="warning" />;
      case AlertSeverity.INFO:
        return <InfoIcon color="info" />;
      default:
        return <InfoIcon />;
    }
  };

  const getSeverityColor = (severity: AlertSeverity) => {
    switch (severity) {
      case AlertSeverity.CRITICAL:
        return 'error';
      case AlertSeverity.WARNING:
        return 'warning';
      case AlertSeverity.INFO:
        return 'info';
      default:
        return 'default';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getAlertStatus = (alert: AlertType) => {
    const preference = alert.alertPreferences?.[0];
    if (preference?.isSnoozed) {
      return { text: 'Snoozed', color: 'secondary' as const };
    }
    if (preference?.isRead) {
      return { text: 'Read', color: 'success' as const };
    }
    return { text: 'Unread', color: 'primary' as const };
  };

  const handleSnoozeAlert = async (alertId: string) => {
    try {
      const snoozeUntil = new Date();
      snoozeUntil.setHours(snoozeUntil.getHours() + 24); // Snooze for 24 hours

      const response = await apiService.snoozeAlert({
        alertId,
        snoozeUntil: snoozeUntil.toISOString(),
      });

      if (response.success) {
        fetchAlerts(); // Refresh alerts
      }
    } catch (err) {
      console.error('Failed to snooze alert:', err);
    }
  };

  const handleMarkAsRead = async (alertId: string, isRead: boolean) => {
    try {
      const response = await apiService.markAlertRead({
        alertId,
        isRead,
      });

      if (response.success) {
        fetchAlerts(); // Refresh alerts
      }
    } catch (err) {
      console.error('Failed to mark alert as read:', err);
    }
  };

  const filteredAlerts = alerts.filter(alert => {
    const matchesSearch = alert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         alert.message.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeverity = severityFilter === 'ALL' || alert.severity === severityFilter;
    
    const preference = alert.alertPreferences?.[0];
    let matchesStatus = true;
    if (statusFilter === 'READ') {
      matchesStatus = preference?.isRead === true;
    } else if (statusFilter === 'UNREAD') {
      matchesStatus = preference?.isRead !== true;
    } else if (statusFilter === 'SNOOZED') {
      matchesStatus = preference?.isSnoozed === true;
    }

    return matchesSearch && matchesSeverity && matchesStatus;
  });

  if (loading) {
    return (
      <Box>
        <Box sx={{ mb: 4 }}>
          <Skeleton variant="text" width={200} height={40} sx={{ mb: 1 }} />
          <Skeleton variant="text" width={300} height={24} />
        </Box>
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Skeleton variant="rectangular" height={60} />
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            {[1, 2, 3].map((item) => (
              <Box key={item} sx={{ mb: 2 }}>
                <Skeleton variant="rectangular" height={80} />
              </Box>
            ))}
          </CardContent>
        </Card>
      </Box>
    );
  }

  const unreadCount = alerts.filter(alert => !alert.alertPreferences?.[0]?.isRead).length;
  const criticalCount = alerts.filter(alert => alert.severity === AlertSeverity.CRITICAL).length;

  return (
    <Fade in={true} timeout={500}>
      <Box>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box>
              <Typography variant="h4" fontWeight={700} gutterBottom>
                My Alerts
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Manage and monitor your alert notifications
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Tooltip title="Refresh alerts">
                <IconButton 
                  onClick={fetchAlerts} 
                  sx={{ 
                    bgcolor: 'primary.50', 
                    color: 'primary.main',
                    '&:hover': { bgcolor: 'primary.100' }
                  }}
                >
                  <RefreshIcon />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          {/* Stats */}
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={4}>
              <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'primary.50', border: '1px solid', borderColor: 'primary.200' }}>
                <Typography variant="h6" color="primary.main" fontWeight={600}>
                  {alerts.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Alerts
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Paper sx={{ p: 2, textAlign: 'center', bgcolor: unreadCount > 0 ? 'warning.50' : 'success.50', border: '1px solid', borderColor: unreadCount > 0 ? 'warning.200' : 'success.200' }}>
                <Typography variant="h6" color={unreadCount > 0 ? 'warning.main' : 'success.main'} fontWeight={600}>
                  {unreadCount}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Unread
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Paper sx={{ p: 2, textAlign: 'center', bgcolor: criticalCount > 0 ? 'error.50' : 'grey.50', border: '1px solid', borderColor: criticalCount > 0 ? 'error.200' : 'grey.200' }}>
                <Typography variant="h6" color={criticalCount > 0 ? 'error.main' : 'text.secondary'} fontWeight={600}>
                  {criticalCount}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Critical
                </Typography>
              </Paper>
            </Grid>
          </Grid>

          {error && (
            <Alert 
              severity="error" 
              sx={{ 
                mb: 3,
                borderRadius: 2,
                '& .MuiAlert-message': { width: '100%' }
              }}
              action={
                <Button color="inherit" size="small" onClick={fetchAlerts}>
                  Retry
                </Button>
              }
            >
              {error}
            </Alert>
          )}
        </Box>

        {/* Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <FilterIcon sx={{ mr: 1, color: 'text.secondary' }} />
              <Typography variant="h6" fontWeight={600}>
                Filters & Search
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
              <TextField
                placeholder="Search alerts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                  endAdornment: searchTerm && (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        onClick={() => setSearchTerm('')}
                      >
                        <ClearIcon />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: 250 }}
              />
              <FormControl sx={{ minWidth: 140 }}>
                <InputLabel>Severity</InputLabel>
                <Select
                  value={severityFilter}
                  label="Severity"
                  onChange={(e) => setSeverityFilter(e.target.value as AlertSeverity | 'ALL')}
                >
                  <MenuItem value="ALL">All Severities</MenuItem>
                  <MenuItem value={AlertSeverity.INFO}>Info</MenuItem>
                  <MenuItem value={AlertSeverity.WARNING}>Warning</MenuItem>
                  <MenuItem value={AlertSeverity.CRITICAL}>Critical</MenuItem>
                </Select>
              </FormControl>
              <FormControl sx={{ minWidth: 140 }}>
                <InputLabel>Status</InputLabel>
                <Select
                  value={statusFilter}
                  label="Status"
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                >
                  <MenuItem value="ALL">All Status</MenuItem>
                  <MenuItem value="UNREAD">Unread</MenuItem>
                  <MenuItem value="READ">Read</MenuItem>
                  <MenuItem value="SNOOZED">Snoozed</MenuItem>
                </Select>
              </FormControl>
              {(searchTerm || severityFilter !== 'ALL' || statusFilter !== 'ALL') && (
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => {
                    setSearchTerm('');
                    setSeverityFilter('ALL');
                    setStatusFilter('ALL');
                  }}
                  startIcon={<ClearIcon />}
                >
                  Clear Filters
                </Button>
              )}
            </Box>
          </CardContent>
        </Card>

        {/* Alerts List */}
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" fontWeight={600}>
                Alert List
                {filteredAlerts.length !== alerts.length && (
                  <Chip 
                    label={`${filteredAlerts.length} of ${alerts.length}`} 
                    size="small" 
                    sx={{ ml: 2 }} 
                    color="primary" 
                    variant="outlined"
                  />
                )}
              </Typography>
            </Box>

            {filteredAlerts.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <Box sx={{ 
                  width: 80, 
                  height: 80, 
                  borderRadius: '50%', 
                  bgcolor: alerts.length === 0 ? 'success.50' : 'grey.100', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 2
                }}>
                  {alerts.length === 0 ? (
                    <CheckCircleIcon sx={{ fontSize: 40, color: 'success.main' }} />
                  ) : (
                    <SearchIcon sx={{ fontSize: 40, color: 'text.secondary' }} />
                  )}
                </Box>
                <Typography variant="h6" color="text.primary" gutterBottom>
                  {alerts.length === 0 ? 'All caught up! 🎉' : 'No matching alerts'}
                </Typography>
                <Typography color="text.secondary">
                  {alerts.length === 0 
                    ? "No alerts at the moment. You're doing great!"
                    : "Try adjusting your filters to see more alerts."
                  }
                </Typography>
              </Box>
            ) : (
              <List sx={{ p: 0 }}>
                {filteredAlerts.map((alert, index) => {
                  const status = getAlertStatus(alert);
                  const preference = alert.alertPreferences?.[0];

                  return (
                    <React.Fragment key={alert.id}>
                      <ListItem
                        sx={{
                          bgcolor: preference?.isRead ? 'grey.50' : 'background.paper',
                          borderRadius: 2,
                          mb: 1,
                          p: 2,
                          border: '1px solid',
                          borderColor: preference?.isRead ? 'grey.200' : 'grey.300',
                          '&:hover': {
                            bgcolor: preference?.isRead ? 'grey.100' : 'grey.50',
                            borderColor: 'primary.300',
                          },
                          transition: 'all 0.2s ease-in-out'
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 40 }}>
                          {getSeverityIcon(alert.severity)}
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                              <Typography variant="subtitle1" fontWeight={600}>
                                {alert.title}
                              </Typography>
                              <Chip
                                label={status.text}
                                color={status.color}
                                size="small"
                                sx={{ fontWeight: 500 }}
                              />
                              <Chip
                                label={alert.severity}
                                color={getSeverityColor(alert.severity)}
                                size="small"
                                variant="outlined"
                                sx={{ fontWeight: 500 }}
                              />
                              {alert.status === AlertStatus.EXPIRED && (
                                <Chip
                                  label="Expired"
                                  color="default"
                                  size="small"
                                  variant="outlined"
                                  sx={{ fontWeight: 500 }}
                                />
                              )}
                            </Box>
                          }
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                {alert.message}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                Created: {formatDate(alert.createdAt)}
                                {alert.expiryTime && (
                                  <> • Expires: {formatDate(alert.expiryTime)}</>
                                )}
                              </Typography>
                            </Box>
                          }
                        />
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          {!preference?.isSnoozed && alert.status === AlertStatus.ACTIVE && (
                            <Button
                              size="small"
                              startIcon={<SnoozeIcon />}
                              onClick={() => handleSnoozeAlert(alert.id)}
                              sx={{ 
                                borderRadius: 1.5,
                                textTransform: 'none',
                                fontWeight: 500
                              }}
                            >
                              Snooze
                            </Button>
                          )}
                          {alert.status === AlertStatus.ACTIVE && (
                            <Button
                              size="small"
                              startIcon={<CheckCircleIcon />}
                              onClick={() => handleMarkAsRead(alert.id, !preference?.isRead)}
                              variant={preference?.isRead ? 'outlined' : 'contained'}
                              sx={{ 
                                borderRadius: 1.5,
                                textTransform: 'none',
                                fontWeight: 500
                              }}
                            >
                              {preference?.isRead ? 'Mark Unread' : 'Mark Read'}
                            </Button>
                          )}
                        </Box>
                      </ListItem>
                      {index < filteredAlerts.length - 1 && <Divider sx={{ my: 1 }} />}
                    </React.Fragment>
                  );
                })}
              </List>
            )}
          </CardContent>
        </Card>
      </Box>
    </Fade>
  );
};

export default AlertsPage;
