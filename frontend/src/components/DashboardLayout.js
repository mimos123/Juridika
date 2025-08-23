import React from 'react';
import DashboardSidebar from './DashboardSidebar';
import { Box, Typography, } from '@mui/material';
import Navbar from './Navbar';

const DashboardLayout = ({ userType, children, title, subtitle, menuItems, activeSection, onSectionChange }) => {
  return (
    <>
      <Navbar />
      <Box sx={{ display: 'flex', minHeight: 'calc(100vh - 64px)' }}>
        {/* Sidebar */}
        <DashboardSidebar 
          userType={userType} 
          menuItems={menuItems}
          activeSection={activeSection}
          onSectionChange={onSectionChange}
        />

        {/* Main Content */}
        
          {/* Enhanced Header */}
          {(title || subtitle) && (
            <Box sx={{ 
              background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.7) 100%)',
              backdropFilter: 'blur(20px)',
              borderBottom: '1px solid rgba(255, 255, 255, 0.3)',
              padding: '24px 32px',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
              position: 'relative',
              zIndex: 1,
              '&::after': {
                content: '""',
                position: 'absolute',
                bottom: 0,
                left: '50%',
                transform: 'translateX(-50%)',
                width: '200px',
                height: '2px',
                background: 'linear-gradient(90deg, transparent, #667eea, transparent)',
              }
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  {title && (
                    <Typography 
                      variant="h3" 
                      sx={{ 
                        fontWeight: 800,
                        fontSize: { xs: '2rem', md: '2.5rem' },
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        marginBottom: subtitle ? '8px' : 0,
                        letterSpacing: '-0.02em',
                        position: 'relative',
                        '&::after': {
                          content: '""',
                          position: 'absolute',
                          bottom: '-4px',
                          left: 0,
                          width: '60px',
                          height: '3px',
                          background: 'linear-gradient(90deg, #667eea, #764ba2)',
                          borderRadius: '2px',
                        }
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
                        fontSize: '1.125rem',
                        fontWeight: 500,
                        opacity: 0.8,
                        letterSpacing: '0.3px'
                      }}
                    >
                      {subtitle}
                    </Typography>
                  )}
                </Box>
                
                
                  {/* Enhanced Date Display */}
                  <Box sx={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.8)',
                    border: '2px solid rgba(102, 126, 234, 0.2)',
                    borderRadius: '16px',
                    padding: '10px 16px',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      backgroundColor: 'rgba(255, 255, 255, 0.9)',
                      transform: 'translateY(-1px)',
                      boxShadow: '0 4px 15px rgba(102, 126, 234, 0.1)',
                    }
                  }}>
                    <Typography variant="body2" sx={{ 
                      color: '#667eea',
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      letterSpacing: '0.3px'
                    }}>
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
          
          {/* Enhanced Content Area */}
          <Box sx={{ 
            flexGrow: 1, 
            padding: '32px', 
            overflow: 'auto',
            position: 'relative',
            zIndex: 1,
          }}>
            <Box sx={{ 
              maxWidth: '1400px', 
              margin: '0 auto',
              '& > *': {
                animation: 'fadeInUp 0.6s ease-out',
              }
            }}>
              {children}
            </Box>
          </Box>
        </Box>
     
      
      {/* Enhanced CSS Animations */}
      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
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
    </>
  );
};

export default DashboardLayout;
