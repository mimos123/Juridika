import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Avatar,
  Box,
  IconButton,
  Badge,
  Paper,
  Stack,
  useTheme,
 
  Chip,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Gavel as GavelIcon,
  Description as DescriptionIcon,
  Groups as GroupsIcon,
  CalendarToday as CalendarIcon,
  Logout as LogoutIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  AccountBalance as AccountBalanceIcon,
} from '@mui/icons-material';

const DashboardSidebarMUI = ({ userType, menuItems }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const theme = useTheme();

  const defaultMenuItems = {
    admin: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        icon: <DashboardIcon />,
        path: '/admin/dashboard'
      },
      {
        id: 'lawyers',
        label: 'Lawyers',
        icon: <GavelIcon />,
        path: '/admin/lawyers',
      },
   
    ],
    avocat: [
     
      {
        id: 'cases',
        label: 'My Cases',
        icon: <DescriptionIcon />,
        path: '/avocat/cases'
      },
      {
        id: 'appointments',
        label: 'Appointments',
        icon: <GroupsIcon />,
        path: '/avocat/appointments'
      },
      {
        id: 'calendar',
        label: 'Calendar',
        icon: <CalendarIcon />,
        path: '/avocat/calendar',
      },
      {
        id: 'documents',
        label: 'Documents',
        icon: <DescriptionIcon />,
        path: '/avocat/documents'
      },
     
    ],
    client: [
      {
        id: 'cases',
        label: 'My Cases',
        icon: <DescriptionIcon />,
        path: '/client/cases'
      },
      {
        id: 'appointments',
        label: 'Appointments',
        icon: <CalendarIcon />,
        path: '/client/appointments',
      },
    ]
  };

  const currentMenuItems = menuItems || defaultMenuItems[userType] || defaultMenuItems.admin;

  const handleNavigation = (path) => {
    navigate(path);
  };

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const getUserTypeDisplay = () => {
    switch (userType) {
      case 'admin':
        return 'Admin Panel';
      case 'avocat':
        return 'Lawyer Panel';
      case 'client':
        return 'Client Panel';
      default:
        return 'Dashboard';
    }
  };

  const drawerWidth = isCollapsed ? 80 : 280;

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          background: 'linear-gradient(145deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
          overflowX: 'hidden',
          border: 'none',
          boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
          position: 'relative',
          height: '100%',
        },
      }}
    >
      {/* Header Section */}
      <Box
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(255,255,255,0.1)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        {!isCollapsed && (
          <Stack direction="row" alignItems="center" spacing={2}>
            <Box
              sx={{
                width: 48,
                height: 48,
                background: 'linear-gradient(135deg, #fff 0%, #f0f0f0 100%)',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                position: 'relative',
              }}
            >
              <AccountBalanceIcon sx={{ color: '#667eea', fontSize: 28 }} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.1rem' }}>
                {getUserTypeDisplay()}
              </Typography>
              <Chip
                label="Professional"
                size="small"
                sx={{
                  bgcolor: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  fontWeight: 600,
                  fontSize: '0.7rem',
                  height: 20,
                }}
              />
            </Box>
          </Stack>
        )}
        
        <IconButton
          onClick={() => setIsCollapsed(!isCollapsed)}
          sx={{
            color: 'white',
            bgcolor: 'rgba(255,255,255,0.1)',
            '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
            borderRadius: '8px',
          }}
        >
          {isCollapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
        </IconButton>
      </Box>

      {/* Navigation Menu */}
      <List sx={{ px: 1, py: 2, flexGrow: 1 }}>
        {currentMenuItems.map((item) => {
          const active = isActive(item.path);
          return (
            <ListItem key={item.id} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => handleNavigation(item.path)}
                sx={{
                  borderRadius: '12px',
                  mx: 1,
                  mb: 0.5,
                  minHeight: 48,
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  background: active 
                    ? 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.1) 100%)'
                    : 'transparent',
                  backdropFilter: active ? 'blur(10px)' : 'none',
                  border: active ? '1px solid rgba(255,255,255,0.3)' : '1px solid transparent',
                  transform: active ? 'translateX(4px)' : 'translateX(0)',
                  '&:hover': {
                    background: 'rgba(255,255,255,0.1)',
                    transform: 'translateX(2px) scale(1.02)',
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: 'white',
                    minWidth: isCollapsed ? 'auto' : 40,
                    justifyContent: 'center',
                    '& .MuiSvgIcon-root': {
                      fontSize: 22,
                    },
                  }}
                >
                  {item.badge ? (
                    <Badge
                      badgeContent={item.badge}
                      sx={{
                        '& .MuiBadge-badge': {
                          bgcolor: '#ff4757',
                          color: 'white',
                          fontWeight: 'bold',
                          fontSize: '0.7rem',
                          minWidth: 18,
                          height: 18,
                        },
                      }}
                    >
                      {item.icon}
                    </Badge>
                  ) : (
                    item.icon
                  )}
                </ListItemIcon>
                {!isCollapsed && (
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      fontWeight: active ? 700 : 500,
                      fontSize: '0.9rem',
                      color: 'white',
                    }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* User Profile Section */}
      <Box sx={{ p: 2, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        {!isCollapsed && (
          <Paper
            sx={{
              p: 2,
              mb: 2,
              background: 'rgba(255,255,255,0.1)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '16px',
              color: 'white',
            }}
          >
            <Stack direction="row" alignItems="center" spacing={2}>
              <Avatar
                sx={{
                  width: 44,
                  height: 44,
                  background: 'linear-gradient(135deg, #4ecdc4 0%, #44a08d 100%)',
                  fontWeight: 'bold',
                  fontSize: '1.2rem',
                  border: '2px solid rgba(255,255,255,0.3)',
                }}
              >
                {user?.fullName?.charAt(0) || 'U'}
              </Avatar>
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: '0.85rem' }} noWrap>
                  {user?.fullName || 'User'}
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.8, fontSize: '0.75rem' }} noWrap>
                  {user?.email || 'user@example.com'}
                </Typography>
              </Box>
            </Stack>
          </Paper>
        )}
        
        {/* Logout Button */}
        <ListItemButton
          onClick={handleLogout}
          sx={{
            borderRadius: '12px',
            border: '1px solid rgba(255,255,255,0.2)',
            background: 'rgba(255,255,255,0.05)',
            '&:hover': {
              background: 'rgba(244, 67, 54, 0.2)',
              borderColor: 'rgba(244, 67, 54, 0.5)',
              transform: 'scale(1.02)',
            },
            transition: 'all 0.3s ease',
          }}
        >
          <ListItemIcon sx={{ color: 'white', minWidth: isCollapsed ? 'auto' : 40 }}>
            <LogoutIcon />
          </ListItemIcon>
          {!isCollapsed && (
            <ListItemText
              primary="Sign Out"
              primaryTypographyProps={{
                fontWeight: 600,
                fontSize: '0.9rem',
                color: 'white',
              }}
            />
          )}
        </ListItemButton>
      </Box>
    </Drawer>
  );
};

export default DashboardSidebarMUI;
