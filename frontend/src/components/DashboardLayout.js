import React from 'react';
import DashboardSidebarMUI from './DashboardSidebarMUI';
import { Box, Typography, TextField, IconButton, Badge } from '@mui/material';
import { Search, Notifications } from '@mui/icons-material';
import Navbar from './Navbar';
const DashboardLayout = ({ userType, children, title, subtitle, menuItems }) => {
  return (
    <>
      <Navbar />
      <Box sx={{ display: 'flex', minHeight: 'calc(100vh - 64px)' }}>
        {/* Sidebar */}
        <DashboardSidebarMUI userType={userType} menuItems={menuItems} />

        {/* Main Content */}
      <Box 
        component="main" 
        sx={{ 
          flexGrow: 1, 
          display: 'flex', 
          flexDirection: 'column',
          backgroundColor: '#f8fafc'
        }}
      >
        {/* Header */}
        {(title || subtitle) && (
          <Box sx={{ 
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(226, 232, 240, 0.5)',
            padding: '24px 32px',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                {title && (
                  <Typography 
                    variant="h4" 
                    sx={{ 
                      fontWeight: 'bold',
                      background: 'linear-gradient(135deg, #1e293b 0%, #1e40af 50%, #7c3aed 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      marginBottom: subtitle ? '8px' : 0
                    }}
                  >
                    {title}
                  </Typography>
                )}
                {subtitle && (
                  <Typography 
                    variant="h6" 
                    sx={{ 
                      color: '#64748b',
                      fontSize: '1.125rem'
                    }}
                  >
                    {subtitle}
                  </Typography>
                )}
              </Box>
                
                {/* Date Display */}
                <Box sx={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.5)',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '8px 16px'
                }}>
                  <Typography variant="body2" sx={{ color: '#64748b' }}>
                    {new Date().toLocaleDateString('en-US', { 
                      weekday: 'short', 
                      month: 'short', 
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </Typography>
                </Box>
            </Box>
          </Box>
        )}
        
        {/* Content Area */}
        <Box sx={{ 
          flexGrow: 1, 
          padding: '32px', 
          overflow: 'auto' 
        }}>
          <Box sx={{ maxWidth: '1280px', margin: '0 auto' }}>
            {children}
          </Box>
        </Box>
      </Box>
      </Box>
    </>
  );
};

export default DashboardLayout;
