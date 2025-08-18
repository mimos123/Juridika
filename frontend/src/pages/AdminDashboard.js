import React from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { 
  Box, 
  Grid, 
  Card, 
  CardContent, 
  Typography, 
  Avatar,
  Stack,
  Chip,
  LinearProgress,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
} from '@mui/material';
import {
  TrendingUp,
  People,
  Gavel,
  MoreVert,
  CheckCircle,
  Schedule,
  Warning,
} from '@mui/icons-material';

const AdminDashboard = () => {
  const stats = [
    {
      title: 'Total Users',
      value: '2,847',
      change: '+12%',
      trend: 'up',
      color: '#667eea',
      icon: <People />
    },
    {
      title: 'Active Lawyers',
      value: '156',
      change: '+5%',
      trend: 'up',
      color: '#4ecdc4',
      icon: <Gavel />
    },
    {
      title: 'Cases Resolved',
      value: '1,234',
      change: '+18%',
      trend: 'up',
      color: '#45b7d1',
      icon: <CheckCircle />
    },
    {
      title: 'Revenue',
      value: '$84,230',
      change: '+22%',
      trend: 'up',
      color: '#f093fb',
      icon: <TrendingUp />
    }
  ];

  const recentActivities = [
    {
      id: 1,
      user: 'Sarah Johnson',
      action: 'Registered as new lawyer',
      time: '2 hours ago',
      status: 'pending',
      avatar: 'S'
    },
    {
      id: 2,
      user: 'Mike Chen',
      action: 'Completed case review',
      time: '4 hours ago',
      status: 'completed',
      avatar: 'M'
    },
    {
      id: 3,
      user: 'Emma Wilson',
      action: 'Updated profile information',
      time: '6 hours ago',
      status: 'completed',
      avatar: 'E'
    },
    {
      id: 4,
      user: 'James Brown',
      action: 'Submitted new case',
      time: '8 hours ago',
      status: 'review',
      avatar: 'J'
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#4caf50';
      case 'pending': return '#ff9800';
      case 'review': return '#2196f3';
      default: return '#757575';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle />;
      case 'pending': return <Schedule />;
      case 'review': return <Warning />;
      default: return <Schedule />;
    }
  };

  return (
    <DashboardLayout 
      userType="admin" 
      title="Admin Dashboard"
      subtitle="Welcome to the Control Panel"
    >
      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card
              sx={{
                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.7) 100%)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                borderRadius: '20px',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
                }
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: '16px',
                      background: `linear-gradient(135deg, ${stat.color}20, ${stat.color}40)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: stat.color,
                    }}
                  >
                    {stat.icon}
                  </Box>
                  <Chip
                    label={stat.change}
                    size="small"
                    sx={{
                      bgcolor: stat.trend === 'up' ? '#e8f5e8' : '#ffe8e8',
                      color: stat.trend === 'up' ? '#2e7d32' : '#d32f2f',
                      fontWeight: 'bold',
                      fontSize: '0.75rem',
                    }}
                  />
                </Stack>
                <Typography variant="h4" sx={{ 
                  fontWeight: 800, 
                  mb: 0.5,
                  color: '#1a202c'
                }}>
                  {stat.value}
                </Typography>
                <Typography variant="body2" sx={{ 
                  color: '#64748b',
                  fontWeight: 500
                }}>
                  {stat.title}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Content Grid */}
      <Grid container spacing={3}>
        {/* Recent Activities */}
        <Grid item xs={12} md={8}>
          <Card
            sx={{
              background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.7) 100%)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '20px',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
              height: 'fit-content',
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
                <Typography variant="h5" sx={{ 
                  fontWeight: 700,
                  color: '#1a202c'
                }}>
                  Recent Activities
                </Typography>
                <IconButton size="small">
                  <MoreVert />
                </IconButton>
              </Stack>
              
              <List sx={{ p: 0 }}>
                {recentActivities.map((activity, index) => (
                  <ListItem
                    key={activity.id}
                    sx={{
                      borderRadius: '12px',
                      mb: 1,
                      border: '1px solid rgba(0, 0, 0, 0.05)',
                      bgcolor: 'rgba(255, 255, 255, 0.5)',
                      '&:hover': {
                        bgcolor: 'rgba(255, 255, 255, 0.8)',
                        transform: 'translateX(4px)',
                        transition: 'all 0.3s ease',
                      }
                    }}
                  >
                    <ListItemAvatar>
                      <Avatar
                        sx={{
                          bgcolor: getStatusColor(activity.status),
                          width: 40,
                          height: 40,
                          fontWeight: 'bold',
                        }}
                      >
                        {activity.avatar}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#1a202c' }}>
                          {activity.user}
                        </Typography>
                      }
                      secondary={
                        <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 0.5 }}>
                          <Typography variant="body2" sx={{ color: '#64748b' }}>
                            {activity.action}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                            • {activity.time}
                          </Typography>
                        </Stack>
                      }
                    />
                    <ListItemSecondaryAction>
                      <Box
                        sx={{
                          color: getStatusColor(activity.status),
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
                        {getStatusIcon(activity.status)}
                      </Box>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* System Overview */}
        <Grid item xs={12} md={4}>
          <Card
            sx={{
              background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.7) 100%)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '20px',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
              height: 'fit-content',
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" sx={{ 
                fontWeight: 700,
                color: '#1a202c',
                mb: 3
              }}>
                System Overview
              </Typography>

              <Stack spacing={3}>
                <Box>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                    <Typography variant="body1" sx={{ fontWeight: 600, color: '#1a202c' }}>
                      Server Performance
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#667eea', fontWeight: 600 }}>
                      92%
                    </Typography>
                  </Stack>
                  <LinearProgress 
                    variant="determinate" 
                    value={92} 
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      bgcolor: '#e2e8f0',
                      '& .MuiLinearProgress-bar': {
                        bgcolor: '#667eea',
                        borderRadius: 4,
                      }
                    }}
                  />
                </Box>

                <Box>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                    <Typography variant="body1" sx={{ fontWeight: 600, color: '#1a202c' }}>
                      Database Usage
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#4ecdc4', fontWeight: 600 }}>
                      67%
                    </Typography>
                  </Stack>
                  <LinearProgress 
                    variant="determinate" 
                    value={67} 
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      bgcolor: '#e2e8f0',
                      '& .MuiLinearProgress-bar': {
                        bgcolor: '#4ecdc4',
                        borderRadius: 4,
                      }
                    }}
                  />
                </Box>

                <Box>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                    <Typography variant="body1" sx={{ fontWeight: 600, color: '#1a202c' }}>
                      Storage
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#f093fb', fontWeight: 600 }}>
                      45%
                    </Typography>
                  </Stack>
                  <LinearProgress 
                    variant="determinate" 
                    value={45} 
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      bgcolor: '#e2e8f0',
                      '& .MuiLinearProgress-bar': {
                        bgcolor: '#f093fb',
                        borderRadius: 4,
                      }
                    }}
                  />
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </DashboardLayout>
  );
};

export default AdminDashboard;
