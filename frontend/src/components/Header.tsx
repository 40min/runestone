import React, { useState } from 'react';
import { ThemeProvider, Typography, Box, IconButton, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { Diamond, User, LogOut, MessageCircle, BookOpen, ScrollText, Menu, X, Repeat2 } from 'lucide-react';
import { CustomButton } from './ui';
import { useAuth } from '../context/AuthContext';
import type { ViewType } from '../types/navigation';

import { coastal, coastalBorder, coastalTheme } from "../theme/coastalStone";

const headerFontFamily = coastal.fonts.ui;
const headerBackground = coastal.colors.navigation;
const headerBorder = coastalBorder;
const headerTextColor = coastal.colors.text;
const headerMutedTextColor = coastal.colors.text;
const navHoverBackground = coastal.colors.hover;
const mobileTargetSize = 44;
const mobileNavIconSize = 16;
const desktopNavIconSize = 19;

interface HeaderProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, onViewChange }) => {
  const activeNavBackground = (currentView === "chat" || currentView === "profile") ? coastal.colors.selected : coastal.colors.navigationSelected;
  const activeNavHoverBackground = (currentView === "chat" || currentView === "profile") ? coastal.colors.secondaryActionHover : coastal.colors.primaryHover;
  const activeNavPressedBackground = (currentView === "chat" || currentView === "profile") ? coastal.colors.secondaryActionPressed : coastal.colors.primaryPressed;
  const { logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const navItems: { id: ViewType; label: string; icon: React.ReactNode }[] = [
    { id: 'analyzer', label: 'Analyzer', icon: <Diamond size={mobileNavIconSize} /> },
    { id: 'vocabulary', label: 'Vocabulary', icon: <BookOpen size={mobileNavIconSize} /> },
    { id: 'recall', label: 'Recall', icon: <Repeat2 size={mobileNavIconSize} /> },
    { id: 'grammar', label: 'Grammar', icon: <ScrollText size={mobileNavIconSize} /> },
    { id: 'chat', label: 'Chat', icon: <MessageCircle size={mobileNavIconSize} /> },
    { id: 'profile', label: 'Profile', icon: <User size={mobileNavIconSize} /> },
  ];

  const drawer = (
    <Box
      onClick={handleDrawerToggle}
      sx={{
        textAlign: 'center',
        height: '100%',
        background: headerBackground,
        color: headerTextColor,
        fontFamily: headerFontFamily,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box sx={{ py: 1.6, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.6, borderBottom: headerBorder }}>
        <Diamond size={coastal.layout.headerBrandIcon} style={{ color: coastal.colors.brandMark, flexShrink: 0 }} />
        <Typography variant="h6" sx={{ ...coastal.type.brand, fontSize: 16, color: headerTextColor, fontFamily: coastal.fonts.heading }}>
          Runestone
        </Typography>
      </Box>
      <List sx={{ flexGrow: 1, px: 1.6, py: 2.4 }}>
        {navItems.map((item) => (
          <ListItem key={item.id} disablePadding sx={{ mb: 0.8 }}>
            <ListItemButton
              onClick={() => onViewChange(item.id)}
              sx={{
                textAlign: 'left',
                borderRadius: coastal.layout.navigationRadius,
                backgroundColor: currentView === item.id ? activeNavBackground : 'transparent',
                color: currentView === item.id ? coastal.colors.text : headerMutedTextColor,
                fontFamily: headerFontFamily,
                px: coastal.spacing.navX,
                py: coastal.spacing.navY,
                minHeight: mobileTargetSize,
                '&:hover': {
                  backgroundColor: currentView === item.id ? activeNavHoverBackground : navHoverBackground,
                  color: headerTextColor,
                },
                '&:active, &:hover:active': {
                  backgroundColor: currentView === item.id ? activeNavPressedBackground : coastal.colors.secondaryActionPressed,
                },
              }}
            >
              <ListItemIcon sx={{ color: 'inherit', minWidth: 32 }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontWeight: currentView === item.id ? 'bold' : 'medium',
                  fontSize: 14,
                  fontFamily: headerFontFamily,
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <Box sx={{ p: 1.6, borderTop: headerBorder }}>
        <CustomButton
          variant="secondary"
          onClick={logout}
          fullWidth
          sx={{
            color: coastal.colors.error,
            justifyContent: 'flex-start',
            fontSize: 14,
            minHeight: mobileTargetSize,
            borderRadius: '8px',
            px: 2.4,
            py: 1.2,
            '&:hover': { backgroundColor: coastal.colors.errorSurface },
          }}
        >
          <LogOut size={mobileNavIconSize} style={{ marginRight: 10 }} />
          Logout
        </CustomButton>
      </Box>
    </Box>
  );

  return (
    <ThemeProvider theme={coastalTheme}>
      <header>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontFamily: headerFontFamily,
          px: { xs: 1.6, md: coastal.spacing.headerX },
          '@media (min-width: 1440px)': { pr: coastal.spacing.headerRightWide },
          minHeight: coastal.layout.headerHeight,
          borderBottom: headerBorder,
          background: headerBackground,
          boxShadow: 'none',
          position: 'sticky',
          top: 0,
          zIndex: 50,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: coastal.spacing.brandGap }}>
          <Diamond size={coastal.layout.headerBrandIcon} style={{ color: coastal.colors.brandMark, flexShrink: 0 }} />
          <Typography
            variant="h6"
            component="h1"
            sx={{
              color: headerTextColor,
              fontFamily: coastal.fonts.heading,
              ...coastal.type.brand,
            }}
          >
            Runestone
          </Typography>
        </Box>

        {/* Desktop Navigation */}
        <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: coastal.spacing.navGap, '@media (min-width: 1440px)': { gap: coastal.spacing.navGapWide }, alignItems: 'center' }}>
          {navItems.map((item) => (
            <CustomButton
              key={item.id}
              variant="secondary"
              onClick={() => onViewChange(item.id)}
              sx={{
                color: currentView === item.id ? coastal.colors.text : headerMutedTextColor,
                backgroundColor: currentView === item.id ? activeNavBackground : 'transparent',
                fontFamily: headerFontFamily,
                ...coastal.type.navigation,
                fontWeight: currentView === item.id ? 700 : 400,
                minWidth: mobileTargetSize,
                minHeight: coastal.layout.navigationHeight,
                borderRadius: coastal.layout.navigationRadius,
                px: coastal.spacing.navItemX,
                '@media (min-width: 1440px)': { px: currentView === item.id ? coastal.spacing.selectedNavXWide : coastal.spacing.navItemX },
                py: coastal.spacing.navY,
                '&:hover': {
                  color: headerTextColor,
                  backgroundColor: currentView === item.id ? activeNavHoverBackground : navHoverBackground,
                },
                '&:active, &:hover:active': {
                  backgroundColor: currentView === item.id ? activeNavPressedBackground : coastal.colors.secondaryActionPressed,
                },
              }}
            >
              {item.id === 'chat' || item.id === 'profile' ? (
                 <span style={{ display: 'flex', alignItems: 'center' }}>
                   {React.cloneElement(item.icon as React.ReactElement<{ size?: number; style?: React.CSSProperties }>, { size: desktopNavIconSize, style: { marginRight: 8 } })}
                   {item.label}
                 </span>
              ) : (
                item.label
              )}
            </CustomButton>
          ))}
          <CustomButton
            variant="secondary"
            onClick={logout}
            sx={{
              color: coastal.colors.error,
              backgroundColor: 'transparent',
              fontFamily: headerFontFamily,
              ...coastal.type.navigation,
              fontWeight: 400,
              minWidth: mobileTargetSize,
              px: 'clamp(5px, 0.8vw, 13px)',
              py: 1.2,
              minHeight: coastal.layout.navigationHeight,
              borderRadius: '8px',
              '&:hover': {
                color: headerTextColor,
                backgroundColor: coastal.colors.errorSurface,
              },
            }}
          >
            <LogOut size={desktopNavIconSize} style={{ marginRight: 8 }} />
            Logout
          </CustomButton>
        </Box>

        {/* Mobile Menu Button */}
        <IconButton
          color="inherit"
          aria-label="open drawer"
          edge="start"
          onClick={handleDrawerToggle}
          sx={{
            display: { md: 'none' },
            color: headerTextColor,
            width: mobileTargetSize,
            height: mobileTargetSize,
            '&:hover': { backgroundColor: navHoverBackground },
          }}
        >
          {mobileOpen ? <X size={desktopNavIconSize} /> : <Menu size={desktopNavIconSize} />}
        </IconButton>
      </Box>

      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        anchor="right"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile.
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: 224,
            background: headerBackground,
            borderLeft: headerBorder,
          },
        }}
      >
        {drawer}
      </Drawer>
      </header>
    </ThemeProvider>
  );
};

export default Header;
