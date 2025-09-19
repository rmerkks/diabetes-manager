import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Box,
  BottomNavigation,
  BottomNavigationAction,
  Paper,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Favorite as GlucoseIcon,
  Medication as MedicationIcon,
  Restaurant as FoodIcon,
  FitnessCenter as ExerciseIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import { useApp } from '../../context/AppContext';
import Dashboard from '../Dashboard/Dashboard';
import GlucoseTracker from '../Glucose/GlucoseTracker';
import MedicationManager from '../Medication/MedicationManager';
import FoodTracker from '../Food/FoodTracker';
import ExerciseTracker from '../Exercise/ExerciseTracker';
import Settings from '../Settings/Settings';
import UserSetup from '../UserSetup/UserSetup';

type TabValue = 'dashboard' | 'glucose' | 'medication' | 'food' | 'exercise' | 'settings';

const MainLayout: React.FC = () => {
  const { state } = useApp();
  const [currentTab, setCurrentTab] = useState<TabValue>('dashboard');

  // Show user setup if no user is configured
  if (!state.user) {
    return <UserSetup />;
  }

  const renderContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'glucose':
        return <GlucoseTracker />;
      case 'medication':
        return <MedicationManager />;
      case 'food':
        return <FoodTracker />;
      case 'exercise':
        return <ExerciseTracker />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Top App Bar */}
      <AppBar position="static" elevation={0}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Diabetes Manager
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            {state.user.name} • {state.user.diabetesType === 'type1' ? 'Type 1' : 'Type 2'}
          </Typography>
        </Toolbar>
      </AppBar>

      {/* Main Content */}
      <Container maxWidth="lg" sx={{ flexGrow: 1, py: 2, pb: 8 }}>
        {renderContent()}
      </Container>

      {/* Bottom Navigation */}
      <Paper
        sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 1000 }}
        elevation={3}
      >
        <BottomNavigation
          value={currentTab}
          onChange={(event, newValue) => setCurrentTab(newValue)}
          showLabels
        >
          <BottomNavigationAction
            label="Dashboard"
            value="dashboard"
            icon={<DashboardIcon />}
          />
          <BottomNavigationAction
            label="Glucose"
            value="glucose"
            icon={<GlucoseIcon />}
          />
          <BottomNavigationAction
            label="Medication"
            value="medication"
            icon={<MedicationIcon />}
          />
          <BottomNavigationAction
            label="Food"
            value="food"
            icon={<FoodIcon />}
          />
          <BottomNavigationAction
            label="Exercise"
            value="exercise"
            icon={<ExerciseIcon />}
          />
          <BottomNavigationAction
            label="Settings"
            value="settings"
            icon={<SettingsIcon />}
          />
        </BottomNavigation>
      </Paper>
    </Box>
  );
};

export default MainLayout;

