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
  Stack,
  useTheme,
  Card,
  CardContent,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Gavel as GavelIcon,
  Assessment as AssessmentIcon,
  Settings as SettingsIcon,
  Home as HomeIcon,
  Description as DescriptionIcon,
  Groups as GroupsIcon,
  CalendarToday as CalendarIcon,
  Search as SearchIcon,
  Message as MessageIcon,
  Person as PersonIcon,
  Logout as LogoutIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
} from '@mui/icons-material';

const DashboardSidebarNew = ({ userType, menuItems }) => {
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
        path: '/admin/dashboard',
        color: '#667eea'
      },
      {
        id: 'users',
        label: 'Users',
        icon: <PeopleIcon />,
        path: '/admin/users',
        color: '#4ecdc4'
      },
      {
        id: 'lawyers',
        label: 'Lawyers',
        icon: <GavelIcon />,
        path: '/admin/lawyers',
        badge: 3,
        color: '#45b7d1'
      },
      {
        id: 'reports',
        label: 'Reports',
        icon: <AssessmentIcon />,
        path: '/admin/reports',
        color: '#f093fb'
      },
      {
        id: 'settings',
        label: 'Settings',
        icon: <SettingsIcon />,
        path: '/admin/settings',
        color: '#fad0c4'
      }
    ],
    avocat: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        icon: <HomeIcon />,
        path: '/avocat/dashboard',
        color: '#667eea'
      },
      {
        id: 'cases',
        label: 'My Cases',
        icon: <DescriptionIcon />,
        path: '/avocat/cases',
        color: '#4ecdc4'
      },
      {
        id: 'appointments',
        label: 'Appointments',
        icon: <GroupsIcon />,
        path: '/avocat/appointments',
        color: '#45b7d1'
      },
      {
        id: 'calendar',
        label: 'Calendar',
        icon: <CalendarIcon />,
        path: '/avocat/calendar',
        badge: 2,
        color: '#f093fb'
      },
      {
        id: 'documents',
        label: 'Documents',
        icon: <DescriptionIcon />,
        path: '/avocat/documents',
        color: '#fad0c4'
      },
      {
        id: 'profile',
        label: 'Profile',
        icon: <PersonIcon />,
        path: '/avocat/profile',
        color: '#a8edea'
      }
    ],
    client: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        icon: <HomeIcon />,
        path: '/client/dashboard',
        color: '#667eea'
      },
      {
        id: 'lawyers',
        label: 'Find Lawyers',
        icon: <SearchIcon />,
        path: '/client/lawyers',
        color: '#4ecdc4'
      },
      {
        id: 'cases',
        label: 'My Cases',
        icon: <DescriptionIcon />,
        path: '/client/cases',
        color: '#45b7d1'
      },
      {
        id: 'appointments',
        label: 'Appointments',
        icon: <CalendarIcon />,
        path: '/client/appointments',
        badge: 1,
        color: '#f093fb'
      },
      {
        id: 'messages',
        label: 'Messages',
        icon: <MessageIcon />,
        path: '/client/messages',
        color: '#fad0c4'
      },
      {
        id: 'profile',
        label: 'Profile',
        icon: <PersonIcon />,
        path: '/client/profile',
        color: '#a8edea'
      }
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
        return { title: 'Admin Panel', subtitle: 'System Control', icon: '⚡' };
      case 'avocat':
        return { title: 'Lawyer Portal', subtitle: 'Legal Practice', icon: '⚖️' };
      case 'client':
        return { title: 'Client Portal', subtitle: 'Legal Services', icon: '👤' };
      default:
        return { title: 'Dashboard', subtitle: 'Welcome', icon: '🏛️' };
    }
  };

  const drawerWidth = isCollapsed ? 80 : 300;
  const userDisplay = getUserTypeDisplay();

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          background: 'linear-gradient(160deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
          color: 'white',
          transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
          overflowX: 'hidden',
          border: 'none',
          boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
          position: 'relative',
          height: '100%',
        },
      }}
    >
      {/* Brand Header */}
      <Box
        sx={{
          p: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '2px',
            background: 'linear-gradient(90deg, transparent, #667eea, transparent)',
          }
        }}
      >
        {!isCollapsed && (
          <Stack direction="row" alignItems="center" spacing={2}>
            <Box
              sx={{
                width: 50,
                height: 50,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
                boxShadow: '0 8px 24px rgba(102, 126, 234, 0.3)',
                position: 'relative',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  top: -2,
                  left: -2,
                  right: -2,
                  bottom: -2,
                  background: 'linear-gradient(45deg, #667eea, #764ba2, #667eea)',
                  borderRadius: '18px',
                  zIndex: -1,
                  opacity: 0.7,
                }
              }}
            >
              {userDisplay.icon}
            </Box>
            <Box>
              <Typography variant="h6" sx={{ 
                fontWeight: 800, 
                fontSize: '1.2rem',
                background: 'linear-gradient(135deg, #fff 0%, #e0e7ff 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                letterSpacing: '0.5px'
              }}>
                {userDisplay.title}
              </Typography>
              <Typography variant="caption" sx={{ 
                color: 'rgba(255,255,255,0.8)',
                fontSize: '0.75rem',
                fontWeight: 500,
                letterSpacing: '1px',
                textTransform: 'uppercase'
              }}>
                {userDisplay.subtitle}
              </Typography>
            </Box>
          </Stack>
        )}
        
        <IconButton
          onClick={() => setIsCollapsed(!isCollapsed)}
          sx={{
            color: 'white',
            bgcolor: 'rgba(255,255,255,0.1)',
            '&:hover': { 
              bgcolor: 'rgba(255,255,255,0.2)',
              transform: 'scale(1.1)',
            },
            borderRadius: '12px',
            transition: 'all 0.3s ease',
            border: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          {isCollapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
        </IconButton>
      </Box>

      {/* Navigation Menu */}
      <List sx={{ px: 2, py: 3, flexGrow: 1 }}>
        {currentMenuItems.map((item, index) => {
          const active = isActive(item.path);
          return (
            <ListItem key={item.id} disablePadding sx={{ mb: 1 }}>
              <ListItemButton
                onClick={() => handleNavigation(item.path)}
                sx={{
                  borderRadius: '16px',
                  mx: 0.5,
                  mb: 0.5,
                  minHeight: 56,
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  background: active 
                    ? 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.1) 100%)'
                    : 'transparent',
                  backdropFilter: active ? 'blur(20px)' : 'none',
                  border: active ? '1px solid rgba(255,255,255,0.2)' : '1px solid transparent',
                  '&:hover': {
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.08) 100%)',
                    transform: 'translateX(8px) scale(1.02)',
                    '& .menu-icon': {
                      transform: 'rotate(10deg) scale(1.1)',
                    }
                  },
                  '&::before': active ? {
                    content: '""',
                    position: 'absolute',
                    left: 0,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: 4,
                    height: 32,
                    bgcolor: item.color || '#667eea',
                    borderRadius: '0 4px 4px 0',
                    boxShadow: `0 0 20px ${item.color || '#667eea'}80`,
                  } : {},
                }}
              >
                <ListItemIcon
                  sx={{
                    color: active ? item.color || '#667eea' : 'rgba(255,255,255,0.9)',
                    minWidth: isCollapsed ? 'auto' : 48,
                    justifyContent: 'center',
                    transition: 'all 0.3s ease',
                    '& .MuiSvgIcon-root': {
                      fontSize: 24,
                      filter: active 
                        ? `drop-shadow(0 0 8px ${item.color || '#667eea'}80)` 
                        : 'none',
                    },
                  }}
                  className="menu-icon"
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
                          minWidth: 20,
                          height: 20,
                          animation: 'pulse 2s infinite',
                          boxShadow: '0 0 10px rgba(255, 71, 87, 0.5)',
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
                      fontSize: '0.95rem',
                      color: active ? 'white' : 'rgba(255,255,255,0.9)',
                      letterSpacing: '0.3px',
                    }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* User Profile Section */}
      <Box sx={{ p: 2 }}>
        {!isCollapsed && (
          <Card
            sx={{
              mb: 2,
              background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '20px',
              color: 'white',
              position: 'relative',
              overflow: 'hidden',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '1px',
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
              }
            }}
          >
            <CardContent sx={{ p: 2.5 }}>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Avatar
                  sx={{
                    width: 48,
                    height: 48,
                    background: 'linear-gradient(135deg, #4ecdc4 0%, #44a08d 100%)',
                    fontWeight: 'bold',
                    fontSize: '1.3rem',
                    border: '2px solid rgba(255,255,255,0.2)',
                    boxShadow: '0 8px 20px rgba(78, 205, 196, 0.3)',
                  }}
                >
                  {user?.fullName?.charAt(0) || 'U'}
                </Avatar>
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography variant="subtitle1" sx={{ 
                    fontWeight: 600, 
                    fontSize: '0.9rem',
                    color: 'white',
                    letterSpacing: '0.3px'
                  }} noWrap>
                    {user?.fullName || 'User'}
                  </Typography>
                  <Typography variant="caption" sx={{ 
                    color: 'rgba(255,255,255,0.7)',
                    fontSize: '0.75rem',
                    display: 'block'
                  }} noWrap>
                    {user?.email || 'user@juridika.com'}
                  </Typography>
                  <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 0.5 }}>
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        bgcolor: '#4caf50',
                        borderRadius: '50%',
                        animation: 'pulse 2s infinite',
                        boxShadow: '0 0 8px rgba(76, 175, 80, 0.6)',
                      }}
                    />
                    <Typography variant="caption" sx={{ 
                      fontSize: '0.7rem', 
                      color: 'rgba(255,255,255,0.8)',
                      fontWeight: 500,
                      letterSpacing: '0.5px'
                    }}>
                      Online
                    </Typography>
                  </Stack>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        )}
        
        {/* Logout Button */}
        <ListItemButton
          onClick={handleLogout}
          sx={{
            borderRadius: '16px',
            border: '1px solid rgba(255,71,87,0.3)',
            background: 'linear-gradient(135deg, rgba(255,71,87,0.1) 0%, rgba(255,71,87,0.05) 100%)',
            '&:hover': {
              background: 'linear-gradient(135deg, rgba(255,71,87,0.2) 0%, rgba(255,71,87,0.1) 100%)',
              borderColor: 'rgba(255,71,87,0.5)',
              transform: 'scale(1.02)',
              '& .logout-icon': {
                transform: 'rotate(-10deg)',
              }
            },
            transition: 'all 0.3s ease',
          }}
        >
          <ListItemIcon sx={{ 
            color: '#ff4757', 
            minWidth: isCollapsed ? 'auto' : 40,
            transition: 'transform 0.3s ease',
          }}
          className="logout-icon"
          >
            <LogoutIcon />
          </ListItemIcon>
          {!isCollapsed && (
            <ListItemText
              primary="Sign Out"
              primaryTypographyProps={{
                fontWeight: 600,
                fontSize: '0.9rem',
                color: '#ff4757',
                letterSpacing: '0.3px',
              }}
            />
          )}
        </ListItemButton>
      </Box>

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes pulse {
          0%, 100% { 
            opacity: 1; 
            transform: scale(1);
          }
          50% { 
            opacity: 0.8;
            transform: scale(1.1);
          }
        }
      `}</style>
    </Drawer>
  );
};

export default DashboardSidebarNew;
