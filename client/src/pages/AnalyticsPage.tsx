import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  IconButton,
  Tooltip,
  Collapse,
  Divider,
  Grid,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Error as CriticalIcon,
  TrendingUp as TrendingUpIcon,
  Schedule as ScheduleIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Refresh as RefreshIcon,
  Visibility as VisibilityIcon,
  Person as PersonIcon,
  Group as GroupIcon,
  Business as BusinessIcon,
} from '@mui/icons-material';
import { AlertAnalytics, AlertSeverity, NotificationStatus, AlertStatus, Alert as AlertType } from '../types';
import apiService from '../services/api';

const AnalyticsPage: React.FC = () => {
  const [analytics, setAnalytics] = useState<AlertAnalytics | null>(null);
  const [alerts, setAlerts] = useState<AlertType[]>([]);
  const [loading, setLoading] = useState(true);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const [error, setError] = useState('');
  const [alertsError, setAlertsError] = useState('');
  const [showAlerts, setShowAlerts] = useState(false);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await apiService.getSystemAnalytics();
      if (response.success && response.data) {
        setAnalytics(response.data);
      } else {
        setError('Failed to fetch analytics');
      }
    } catch (err) {
      setError('Error loading analytics');
    } finally {
      setLoading(false);
    }
  };

  const fetchAlerts = async () => {
    try {
      setAlertsLoading(true);
      setAlertsError('');
      const response = await apiService.getAlerts();
      console.log('Analytics: API response:', response);
      if (response.success && response.data) {
        console.log('Analytics: Setting alerts:', response.data);
        setAlerts(response.data);
      } else {
        console.log('Analytics: Failed to fetch alerts:', response);
        setAlertsError('Failed to fetch alerts');
      }
    } catch (err) {
      console.error('Analytics: Error loading alerts:', err);
      setAlertsError('Error loading alerts');
    } finally {
      setAlertsLoading(false);
    }
  };

  const handleToggleAlerts = () => {
    if (!showAlerts && alerts.length === 0) {
      fetchAlerts();
    }
    setShowAlerts(!showAlerts);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return 'error';
      case 'WARNING':
        return 'warning';
      case 'INFO':
        return 'info';
      default:
        return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'success';
      case 'EXPIRED':
        return 'warning';
      case 'ARCHIVED':
        return 'default';
      default:
        return 'default';
    }
  };

  const getNotificationStatusColor = (status: NotificationStatus) => {
    switch (status) {
      case NotificationStatus.READ:
        return 'success';
      case NotificationStatus.DELIVERED:
        return 'info';
      case NotificationStatus.SNOOZED:
        return 'warning';
      case NotificationStatus.PENDING:
        return 'default';
      default:
        return 'default';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return <CriticalIcon color="error" />;
      case 'WARNING':
        return <WarningIcon color="warning" />;
      case 'INFO':
        return <InfoIcon color="info" />;
      default:
        return <InfoIcon />;
    }
  };

  const getTargetIcon = (targetType: string) => {
    switch (targetType) {
      case 'ORGANIZATION':
        return <BusinessIcon color="primary" />;
      case 'TEAM':
        return <GroupIcon color="secondary" />;
      case 'USER':
        return <PersonIcon color="info" />;
      default:
        return <PersonIcon />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getDeliveryTypeColor = (deliveryType: string) => {
    switch (deliveryType) {
      case 'IN_APP':
        return 'primary';
      case 'EMAIL':
        return 'secondary';
      case 'SMS':
        return 'warning';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error">
        {error}
      </Alert>
    );
  }

  if (!analytics) {
    return (
      <Alert severity="info">
        No analytics data available.
      </Alert>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        System Analytics
      </Typography>
      <Typography variant="body1" color="text.secondary" gutterBottom>
        Overview of alerts, notifications, and system performance metrics.
      </Typography>

      {/* Key Metrics */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mb: 3 }}>
        <Box sx={{ flex: '1 1 250px', minWidth: '250px' }}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={1}>
                <NotificationsIcon color="primary" sx={{ mr: 1 }} />
                <Typography color="textSecondary" gutterBottom>
                  Total Alerts
                </Typography>
              </Box>
              <Typography variant="h4">
                {analytics.totalAlerts}
              </Typography>
            </CardContent>
          </Card>
        </Box>

        <Box sx={{ flex: '1 1 250px', minWidth: '250px' }}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={1}>
                <TrendingUpIcon color="success" sx={{ mr: 1 }} />
                <Typography color="textSecondary" gutterBottom>
                  Read Rate
                </Typography>
              </Box>
              <Typography variant="h4">
                {analytics.readRate.toFixed(1)}%
              </Typography>
            </CardContent>
          </Card>
        </Box>

        <Box sx={{ flex: '1 1 250px', minWidth: '250px' }}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={1}>
                <ScheduleIcon color="warning" sx={{ mr: 1 }} />
                <Typography color="textSecondary" gutterBottom>
                  Snooze Rate
                </Typography>
              </Box>
              <Typography variant="h4">
                {analytics.snoozeRate.toFixed(1)}%
              </Typography>
            </CardContent>
          </Card>
        </Box>

        <Box sx={{ flex: '1 1 250px', minWidth: '250px' }}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={1}>
                <CriticalIcon color="error" sx={{ mr: 1 }} />
                <Typography color="textSecondary" gutterBottom>
                  Avg Response Time
                </Typography>
              </Box>
              <Typography variant="h4">
                {analytics.averageResponseTime.toFixed(0)}m
              </Typography>
            </CardContent>
          </Card>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
        {/* Alerts by Severity */}
        <Box sx={{ flex: '1 1 400px', minWidth: '400px' }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Alerts by Severity
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Severity</TableCell>
                      <TableCell align="right">Count</TableCell>
                      <TableCell align="right">Percentage</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {Object.entries(analytics.alertsBySeverity).map(([severity, count]) => (
                      <TableRow key={severity}>
                        <TableCell>
                          <Chip
                            label={severity}
                            color={getSeverityColor(severity as AlertSeverity)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="right">{count}</TableCell>
                        <TableCell align="right">
                          {analytics.totalAlerts > 0 
                            ? ((count / analytics.totalAlerts) * 100).toFixed(1)
                            : 0}%
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Box>

        {/* Alerts by Status */}
        <Box sx={{ flex: '1 1 400px', minWidth: '400px' }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Alerts by Status
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Status</TableCell>
                      <TableCell align="right">Count</TableCell>
                      <TableCell align="right">Percentage</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {Object.entries(analytics.alertsByStatus).map(([status, count]) => (
                      <TableRow key={status}>
                        <TableCell>
                          <Chip
                            label={status}
                            color={getStatusColor(status as AlertStatus)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="right">{count}</TableCell>
                        <TableCell align="right">
                          {analytics.totalAlerts > 0 
                            ? ((count / analytics.totalAlerts) * 100).toFixed(1)
                            : 0}%
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Box>

        {/* Notifications by Status */}
        <Box sx={{ flex: '1 1 400px', minWidth: '400px' }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Notifications by Status
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Status</TableCell>
                      <TableCell align="right">Count</TableCell>
                      <TableCell align="right">Percentage</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {Object.entries(analytics.notificationsByStatus).map(([status, count]) => (
                      <TableRow key={status}>
                        <TableCell>
                          <Chip
                            label={status}
                            color={getNotificationStatusColor(status as NotificationStatus)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="right">{count}</TableCell>
                        <TableCell align="right">
                          {analytics.totalNotifications > 0 
                            ? ((count / analytics.totalNotifications) * 100).toFixed(1)
                            : 0}%
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Box>

        {/* Performance Metrics */}
        <Box sx={{ flex: '1 1 400px', minWidth: '400px' }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Performance Metrics
              </Typography>
              <Box display="flex" flexDirection="column" gap={2}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2">Total Notifications</Typography>
                  <Typography variant="h6">{analytics.totalNotifications}</Typography>
                </Box>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2">Read Rate</Typography>
                  <Typography variant="h6" color="success.main">
                    {analytics.readRate.toFixed(1)}%
                  </Typography>
                </Box>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2">Snooze Rate</Typography>
                  <Typography variant="h6" color="warning.main">
                    {analytics.snoozeRate.toFixed(1)}%
                  </Typography>
                </Box>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2">Avg Response Time</Typography>
                  <Typography variant="h6" color="info.main">
                    {analytics.averageResponseTime.toFixed(0)} minutes
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>

      {/* Alerts Management Section */}
      <Box sx={{ mt: 4 }}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <NotificationsIcon color="primary" />
                <Typography variant="h5">
                  All Alerts
                </Typography>
                <Chip 
                  label={alerts.length} 
                  color="primary" 
                  size="small"
                  sx={{ ml: 1 }}
                />
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Tooltip title="Refresh alerts">
                  <IconButton 
                    onClick={fetchAlerts}
                    disabled={alertsLoading}
                    sx={{ 
                      bgcolor: 'primary.50', 
                      color: 'primary.main',
                      '&:hover': { bgcolor: 'primary.100' }
                    }}
                  >
                    <RefreshIcon />
                  </IconButton>
                </Tooltip>
                <Button
                  variant="outlined"
                  startIcon={showAlerts ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                  onClick={handleToggleAlerts}
                >
                  {showAlerts ? 'Hide Alerts' : 'View All Alerts'}
                </Button>
              </Box>
            </Box>

            <Collapse in={showAlerts}>
              {alertsError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {alertsError}
                </Alert>
              )}

              {alertsLoading ? (
                <Box display="flex" justifyContent="center" p={3}>
                  <CircularProgress />
                </Box>
              ) : alerts.length === 0 ? (
                <Alert severity="info">
                  No alerts found. Create some alerts to see them here.
                </Alert>
              ) : (
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Alert</TableCell>
                        <TableCell>Severity</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Delivery</TableCell>
                        <TableCell>Targets</TableCell>
                        <TableCell>Created</TableCell>
                        <TableCell>Expires</TableCell>
                        <TableCell>Created By</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {alerts.map((alert) => (
                        <TableRow key={alert.id} hover>
                          <TableCell>
                            <Box>
                              <Typography variant="subtitle2" fontWeight={600}>
                                {alert.title}
                              </Typography>
                              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                {alert.message.length > 100 
                                  ? `${alert.message.substring(0, 100)}...` 
                                  : alert.message
                                }
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              {getSeverityIcon(alert.severity as string)}
                              <Chip
                                label={alert.severity}
                                color={getSeverityColor(alert.severity as string)}
                                size="small"
                              />
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={alert.status}
                              color={getStatusColor(alert.status as string)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={alert.deliveryType}
                              color={getDeliveryTypeColor(alert.deliveryType)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                              {alert.alertTargets?.map((target, index) => (
                                <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                  {getTargetIcon(target.targetType)}
                                  <Typography variant="caption">
                                    {target.targetType}
                                    {target.targetId && ` (${target.targetId.substring(0, 8)}...)`}
                                  </Typography>
                                </Box>
                              ))}
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {formatDate(alert.createdAt)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {alert.expiryTime ? formatDate(alert.expiryTime) : 'Never'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {alert.createdBy?.name || 'Unknown'}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Collapse>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default AnalyticsPage;
