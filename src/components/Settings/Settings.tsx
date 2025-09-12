import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Switch,
  FormControlLabel,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
} from '@mui/material';
import {
  Person as PersonIcon,
  Notifications as NotificationsIcon,
  Security as SecurityIcon,
  DataUsage as DataIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Download as DownloadIcon,
  Info as InfoIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import { useApp } from '../../context/AppContext';
import { User } from '../../types';
import { format } from 'date-fns';

const Settings: React.FC = () => {
  const { state, dispatch, handleDeleteAllData } = useApp();
  const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [profileFormData, setProfileFormData] = useState({
    name: state.user?.name || '',
    email: state.user?.email || '',
    diabetesType: state.user?.diabetesType || 'type1',
    diagnosisDate: state.user?.diagnosisDate || '',
    targetGlucoseMin: state.user?.targetGlucoseRange.min || 80,
    targetGlucoseMax: state.user?.targetGlucoseRange.max || 180,
  });
  const [preferences, setPreferences] = useState({
    notifications: true,
    glucoseReminders: true,
    medicationReminders: true,
    exerciseReminders: false,
    mealReminders: false,
    darkMode: false,
    units: 'mg/dL' as 'mg/dL' | 'mmol/L',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!state.user) return null;

  const handleOpenProfileDialog = () => {
    setProfileFormData({
      name: state.user!.name,
      email: state.user!.email,
      diabetesType: state.user!.diabetesType,
      diagnosisDate: state.user!.diagnosisDate,
      targetGlucoseMin: state.user!.targetGlucoseRange.min,
      targetGlucoseMax: state.user!.targetGlucoseRange.max,
    });
    setErrors({});
    setIsProfileDialogOpen(true);
  };

  const handleCloseProfileDialog = () => {
    setIsProfileDialogOpen(false);
    setErrors({});
  };

  const validateProfileForm = () => {
    const newErrors: Record<string, string> = {};

    if (!profileFormData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (!profileFormData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(profileFormData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!profileFormData.diagnosisDate) {
      newErrors.diagnosisDate = 'Diagnosis date is required';
    }
    if (profileFormData.targetGlucoseMin >= profileFormData.targetGlucoseMax) {
      newErrors.targetGlucose = 'Minimum glucose must be less than maximum';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateProfileForm()) {
      return;
    }

    const updatedUser: User = {
      ...state.user!,
      name: profileFormData.name,
      email: profileFormData.email,
      diabetesType: profileFormData.diabetesType as 'type1' | 'type2',
      diagnosisDate: profileFormData.diagnosisDate,
      targetGlucoseRange: {
        min: profileFormData.targetGlucoseMin,
        max: profileFormData.targetGlucoseMax,
      },
    };

    dispatch({ type: 'SET_USER', payload: updatedUser });
    handleCloseProfileDialog();
  };

  const handleDeleteAllDataClick = () => {
    // Use the secure delete function from context
    handleDeleteAllData();
    setIsDeleteDialogOpen(false);
  };

  const handleExportData = () => {
    const data = {
      user: state.user,
      bloodGlucoseReadings: state.bloodGlucoseReadings,
      medications: state.medications,
      medicationLogs: state.medicationLogs,
      foodEntries: state.foodEntries,
      exerciseEntries: state.exerciseEntries,
      reminders: state.reminders,
      exportDate: new Date().toISOString(),
    };

    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `diabetes-data-${format(new Date(), 'yyyy-MM-dd')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getDiabetesTypeLabel = (type: string) => {
    return type === 'type1' ? 'Type 1 Diabetes' : 'Type 2 Diabetes';
  };

  const getDiabetesTypeColor = (type: string) => {
    return type === 'type1' ? 'error' : 'warning';
  };

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Settings
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Manage your profile, preferences, and app settings.
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Profile Information */}
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <PersonIcon sx={{ color: 'primary.main', mr: 1 }} />
              <Typography variant="h6">Profile Information</Typography>
            </Box>
            <List>
              <ListItem>
                <ListItemText
                  primary="Name"
                  secondary={state.user.name}
                />
                <ListItemSecondaryAction>
                  <IconButton edge="end" onClick={handleOpenProfileDialog}>
                    <EditIcon />
                  </IconButton>
                </ListItemSecondaryAction>
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Email"
                  secondary={state.user.email}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Diabetes Type"
                  secondary={
                    <Chip
                      label={getDiabetesTypeLabel(state.user.diabetesType)}
                      color={getDiabetesTypeColor(state.user.diabetesType)}
                      size="small"
                    />
                  }
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Diagnosis Date"
                  secondary={format(new Date(state.user.diagnosisDate), 'MMM dd, yyyy')}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Target Glucose Range"
                  secondary={`${state.user.targetGlucoseRange.min} - ${state.user.targetGlucoseRange.max} mg/dL`}
                />
              </ListItem>
            </List>
          </CardContent>
        </Card>

        {/* Notifications & Reminders */}
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <NotificationsIcon sx={{ color: 'primary.main', mr: 1 }} />
              <Typography variant="h6">Notifications & Reminders</Typography>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={preferences.notifications}
                    onChange={(e) => setPreferences(prev => ({ ...prev, notifications: e.target.checked }))}
                  />
                }
                label="Enable Notifications"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={preferences.glucoseReminders}
                    onChange={(e) => setPreferences(prev => ({ ...prev, glucoseReminders: e.target.checked }))}
                    disabled={!preferences.notifications}
                  />
                }
                label="Glucose Testing Reminders"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={preferences.medicationReminders}
                    onChange={(e) => setPreferences(prev => ({ ...prev, medicationReminders: e.target.checked }))}
                    disabled={!preferences.notifications}
                  />
                }
                label="Medication Reminders"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={preferences.exerciseReminders}
                    onChange={(e) => setPreferences(prev => ({ ...prev, exerciseReminders: e.target.checked }))}
                    disabled={!preferences.notifications}
                  />
                }
                label="Exercise Reminders"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={preferences.mealReminders}
                    onChange={(e) => setPreferences(prev => ({ ...prev, mealReminders: e.target.checked }))}
                    disabled={!preferences.notifications}
                  />
                }
                label="Meal Reminders"
              />
            </Box>
          </CardContent>
        </Card>

        {/* App Preferences */}
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <SettingsIcon sx={{ color: 'primary.main', mr: 1 }} />
              <Typography variant="h6">App Preferences</Typography>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={preferences.darkMode}
                    onChange={(e) => setPreferences(prev => ({ ...prev, darkMode: e.target.checked }))}
                  />
                }
                label="Dark Mode"
              />
              <FormControl fullWidth>
                <InputLabel>Glucose Units</InputLabel>
                <Select
                  value={preferences.units}
                  label="Glucose Units"
                  onChange={(e) => setPreferences(prev => ({ ...prev, units: e.target.value as 'mg/dL' | 'mmol/L' }))}
                >
                  <MenuItem value="mg/dL">mg/dL (US)</MenuItem>
                  <MenuItem value="mmol/L">mmol/L (International)</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <DataIcon sx={{ color: 'primary.main', mr: 1 }} />
              <Typography variant="h6">Data Management</Typography>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
                onClick={handleExportData}
                fullWidth
              >
                Export All Data
              </Button>
              <Alert severity="info" sx={{ mt: 1 }}>
                <Typography variant="body2">
                  Export your data as a JSON file for backup or sharing with healthcare providers.
                </Typography>
              </Alert>
            </Box>
          </CardContent>
        </Card>

        {/* Statistics */}
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <InfoIcon sx={{ color: 'primary.main', mr: 1 }} />
              <Typography variant="h6">Data Statistics</Typography>
            </Box>
            <List>
              <ListItem>
                <ListItemText
                  primary="Blood Glucose Readings"
                  secondary={`${state.bloodGlucoseReadings.length} total readings`}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Medications"
                  secondary={`${state.medications.length} medications, ${state.medicationLogs.length} logs`}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Food Entries"
                  secondary={`${state.foodEntries.length} food entries logged`}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Exercise Entries"
                  secondary={`${state.exerciseEntries.length} exercise sessions logged`}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Account Created"
                  secondary={format(new Date(state.user.createdAt), 'MMM dd, yyyy')}
                />
              </ListItem>
            </List>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card sx={{ border: '1px solid', borderColor: 'error.main' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <SecurityIcon sx={{ color: 'error.main', mr: 1 }} />
              <Typography variant="h6" color="error.main">Danger Zone</Typography>
            </Box>
            <Alert severity="warning" sx={{ mb: 2 }}>
              <Typography variant="body2">
                <strong>Warning:</strong> This action cannot be undone. All your data will be permanently deleted.
              </Typography>
            </Alert>
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={() => setIsDeleteDialogOpen(true)}
              fullWidth
            >
              Delete All Data & Reset Account
            </Button>
          </CardContent>
        </Card>
      </Box>

      {/* Profile Edit Dialog */}
      <Dialog open={isProfileDialogOpen} onClose={handleCloseProfileDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Profile</DialogTitle>
        <form onSubmit={handleProfileSubmit}>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <TextField
                  sx={{ flex: '1 1 300px', minWidth: '250px' }}
                  label="Full Name"
                  value={profileFormData.name}
                  onChange={(e) => setProfileFormData(prev => ({ ...prev, name: e.target.value }))}
                  error={!!errors.name}
                  helperText={errors.name}
                  required
                />
                <TextField
                  sx={{ flex: '1 1 300px', minWidth: '250px' }}
                  label="Email"
                  type="email"
                  value={profileFormData.email}
                  onChange={(e) => setProfileFormData(prev => ({ ...prev, email: e.target.value }))}
                  error={!!errors.email}
                  helperText={errors.email}
                  required
                />
              </Box>
              
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <FormControl sx={{ flex: '1 1 300px', minWidth: '250px' }} required>
                  <InputLabel>Diabetes Type</InputLabel>
                  <Select
                    value={profileFormData.diabetesType}
                    label="Diabetes Type"
                    onChange={(e) => setProfileFormData(prev => ({ ...prev, diabetesType: e.target.value }))}
                  >
                    <MenuItem value="type1">Type 1 Diabetes</MenuItem>
                    <MenuItem value="type2">Type 2 Diabetes</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  sx={{ flex: '1 1 300px', minWidth: '250px' }}
                  label="Diagnosis Date"
                  type="date"
                  value={profileFormData.diagnosisDate}
                  onChange={(e) => setProfileFormData(prev => ({ ...prev, diagnosisDate: e.target.value }))}
                  error={!!errors.diagnosisDate}
                  helperText={errors.diagnosisDate}
                  InputLabelProps={{ shrink: true }}
                  required
                />
              </Box>
              
              <Box>
                <Typography variant="h6" gutterBottom>
                  Target Blood Glucose Range (mg/dL)
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  <TextField
                    sx={{ flex: '1 1 200px', minWidth: '150px' }}
                    label="Minimum"
                    type="number"
                    value={profileFormData.targetGlucoseMin}
                    onChange={(e) => setProfileFormData(prev => ({ ...prev, targetGlucoseMin: parseInt(e.target.value) || 0 }))}
                    error={!!errors.targetGlucose}
                  />
                  <TextField
                    sx={{ flex: '1 1 200px', minWidth: '150px' }}
                    label="Maximum"
                    type="number"
                    value={profileFormData.targetGlucoseMax}
                    onChange={(e) => setProfileFormData(prev => ({ ...prev, targetGlucoseMax: parseInt(e.target.value) || 0 }))}
                    error={!!errors.targetGlucose}
                  />
                </Box>
                {errors.targetGlucose && (
                  <Alert severity="error" sx={{ mt: 1 }}>
                    {errors.targetGlucose}
                  </Alert>
                )}
              </Box>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseProfileDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              Save Changes
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onClose={() => setIsDeleteDialogOpen(false)}>
        <DialogTitle>Delete All Data</DialogTitle>
        <DialogContent>
          <Alert severity="error" sx={{ mb: 2 }}>
            <Typography variant="body2">
              <strong>This action cannot be undone!</strong> This will permanently delete all your data including:
            </Typography>
          </Alert>
          <List dense>
            <ListItem>
              <ListItemText primary="• All blood glucose readings" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• All medication logs" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• All food entries" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• All exercise entries" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• All reminders and settings" />
            </ListItem>
          </List>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            You will be redirected to the setup screen to create a new account.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteAllDataClick} color="error" variant="contained">
            Delete All Data
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Settings;
