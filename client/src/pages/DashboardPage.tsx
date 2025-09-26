import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Alert,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Button,
  Grid,
  Paper,
  LinearProgress,
  Skeleton,
  IconButton,
  Tooltip,
  Fade,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Error as CriticalIcon,
  Snooze as SnoozeIcon,
  CheckCircle as CheckCircleIcon,
  TrendingUp as TrendingUpIcon,
  Schedule as ScheduleIcon,
  Security as SecurityIcon,
  Refresh as RefreshIcon,
  Visibility as VisibilityIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { Alert as AlertType, AlertSeverity } from '../types';
import apiService from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const DashboardPage: React.FC = () => {
  const [alerts, setAlerts] = useState<AlertType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchAlerts();
  }, []);

  useEffect(() => {
    console.log('Dashboard: alerts.length:', alerts.length, 'alerts:', alerts);
    if (alerts.length > 0) {
      console.log('Dashboard: First alert:', alerts[0]);
    }
  }, [alerts]);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const response = await apiService.getUserAlerts();
      console.log('Dashboard: API response:', response);
      if (response.success && response.data) {
        console.log('Dashboard: Setting alerts:', response.data);
        setAlerts(response.data);
      } else {
        console.log('Dashboard: Failed to fetch alerts:', response);
        setError('Failed to fetch alerts');
      }
    } catch (err) {
      console.error('Dashboard: Error loading alerts:', err);
      setError('Error loading alerts');
    } finally {
      setLoading(false);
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

  if (loading) {
    return (
      <Box>
        <Box sx={{ mb: 4 }}>
          <Skeleton variant="text" width={300} height={40} sx={{ mb: 1 }} />
          <Skeleton variant="text" width={400} height={24} />
        </Box>
        <Grid container spacing={3}>
          {[1, 2, 3, 4].map((item) => (
            <Grid item xs={12} sm={6} md={3} key={item}>
              <Card>
                <CardContent>
                  <Skeleton variant="text" width="60%" height={24} />
                  <Skeleton variant="text" width="40%" height={32} />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  const unreadCount = alerts.filter(alert => !alert.alertPreferences?.[0]?.isRead).length;
  const snoozedCount = alerts.filter(alert => alert.alertPreferences?.[0]?.isSnoozed).length;
  const criticalCount = alerts.filter(alert => alert.severity === AlertSeverity.CRITICAL).length;

  return (
    <Fade in={true} timeout={500}>
      <Box>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box>
              <Typography variant="h4" fontWeight={700} gutterBottom>
                Welcome back, {user?.name}! 👋
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                Here's what's happening with your alerts and notifications.
              </Typography>
            </Box>
            <Tooltip title="Refresh data">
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

        {/* Summary Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ 
              height: '100%',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <Box sx={{ position: 'absolute', top: 0, right: 0, opacity: 0.1 }}>
                <NotificationsIcon sx={{ fontSize: 80 }} />
              </Box>
              <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <NotificationsIcon sx={{ mr: 1 }} />
                  <Typography variant="body2" fontWeight={500}>
                    Total Alerts
                  </Typography>
                </Box>
                <Typography variant="h3" fontWeight={700}>
                  {alerts.length}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  All time alerts
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ 
              height: '100%',
              background: unreadCount > 0 
                ? 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
                : 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              color: 'white',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <Box sx={{ position: 'absolute', top: 0, right: 0, opacity: 0.1 }}>
                <VisibilityIcon sx={{ fontSize: 80 }} />
              </Box>
              <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <VisibilityIcon sx={{ mr: 1 }} />
                  <Typography variant="body2" fontWeight={500}>
                    Unread
                  </Typography>
                </Box>
                <Typography variant="h3" fontWeight={700}>
                  {unreadCount}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  {unreadCount > 0 ? 'Needs attention' : 'All caught up!'}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ 
              height: '100%',
              background: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
              color: '#8b4513',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <Box sx={{ position: 'absolute', top: 0, right: 0, opacity: 0.1 }}>
                <ScheduleIcon sx={{ fontSize: 80 }} />
              </Box>
              <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <ScheduleIcon sx={{ mr: 1 }} />
                  <Typography variant="body2" fontWeight={500}>
                    Snoozed
                  </Typography>
                </Box>
                <Typography variant="h3" fontWeight={700}>
                  {snoozedCount}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Temporarily hidden
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ 
              height: '100%',
              background: criticalCount > 0 
                ? 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)'
                : 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
              color: criticalCount > 0 ? 'white' : '#2c3e50',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <Box sx={{ position: 'absolute', top: 0, right: 0, opacity: 0.1 }}>
                <SecurityIcon sx={{ fontSize: 80 }} />
              </Box>
              <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <SecurityIcon sx={{ mr: 1 }} />
                  <Typography variant="body2" fontWeight={500}>
                    Critical
                  </Typography>
                </Box>
                <Typography variant="h3" fontWeight={700}>
                  {criticalCount}
                </Typography>
                <Typography variant="body2" sx={{ opacity: criticalCount > 0 ? 0.9 : 0.8 }}>
                  {criticalCount > 0 ? 'Urgent attention needed' : 'No critical issues'}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Recent Alerts */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Box>
                <Typography variant="h5" fontWeight={600} gutterBottom>
                  Recent Alerts
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Latest alerts and notifications
                </Typography>
              </Box>
              <Button
                variant="contained"
                onClick={() => navigate('/alerts')}
                sx={{ 
                  borderRadius: 2,
                  textTransform: 'none',
                  fontWeight: 500
                }}
              >
                View All Alerts
              </Button>
            </Box>

            {alerts.length === 0 ? (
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
                  mb: 2
                }}>
                  <CheckCircleIcon sx={{ fontSize: 40, color: 'success.main' }} />
                </Box>
                <Typography variant="h6" color="text.primary" gutterBottom>
                  All caught up! 🎉
                </Typography>
                <Typography color="text.secondary">
                  No alerts at the moment. You're doing great!
                </Typography>
              </Box>
            ) : (
              <List sx={{ p: 0 }}>
                {alerts.slice(0, 5).map((alert, index) => {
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
                          {getSeverityIcon(alert.severity as string)}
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
                                color={getSeverityColor(alert.severity as string)}
                                size="small"
                                variant="outlined"
                                sx={{ fontWeight: 500 }}
                              />
                            </Box>
                          }
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                {alert.message}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {formatDate(alert.createdAt)}
                              </Typography>
                            </Box>
                          }
                        />
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          {!preference?.isSnoozed && (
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
                        </Box>
                      </ListItem>
                      {index < alerts.slice(0, 5).length - 1 && <Divider sx={{ my: 1 }} />}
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

export default DashboardPage;
