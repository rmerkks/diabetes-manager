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
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Medication as MedicationIcon,
  CheckCircle as TakenIcon,
} from '@mui/icons-material';
import { useApp } from '../../context/AppContext';
import { Medication, MedicationLog } from '../../types';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';

const MedicationManager: React.FC = () => {
  const { state, dispatch } = useApp();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLogDialogOpen, setIsLogDialogOpen] = useState(false);
  const [editingMedication, setEditingMedication] = useState<Medication | null>(null);
  const [selectedMedicationForLog, setSelectedMedicationForLog] = useState<Medication | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'oral' as 'insulin' | 'oral' | 'other',
    dosage: '',
    frequency: '',
    instructions: '',
    isActive: true,
  });
  const [logFormData, setLogFormData] = useState({
    dosage: '',
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!state.user) return null;

  const handleOpenDialog = (medication?: Medication) => {
    if (medication) {
      setEditingMedication(medication);
      setFormData({
        name: medication.name,
        type: medication.type,
        dosage: medication.dosage,
        frequency: medication.frequency,
        instructions: medication.instructions || '',
        isActive: medication.isActive,
      });
    } else {
      setEditingMedication(null);
      setFormData({
        name: '',
        type: 'oral',
        dosage: '',
        frequency: '',
        instructions: '',
        isActive: true,
      });
    }
    setErrors({});
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingMedication(null);
    setFormData({
      name: '',
      type: 'oral',
      dosage: '',
      frequency: '',
      instructions: '',
      isActive: true,
    });
    setErrors({});
  };

  const handleOpenLogDialog = (medication: Medication) => {
    setSelectedMedicationForLog(medication);
    setLogFormData({
      dosage: medication.dosage,
      notes: '',
    });
    setIsLogDialogOpen(true);
  };

  const handleCloseLogDialog = () => {
    setIsLogDialogOpen(false);
    setSelectedMedicationForLog(null);
    setLogFormData({
      dosage: '',
      notes: '',
    });
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Medication name is required';
    }
    if (!formData.dosage.trim()) {
      newErrors.dosage = 'Dosage is required';
    }
    if (!formData.frequency.trim()) {
      newErrors.frequency = 'Frequency is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const medication: Medication = {
      id: editingMedication?.id || uuidv4(),
      userId: state.user!.id,
      name: formData.name,
      type: formData.type,
      dosage: formData.dosage,
      frequency: formData.frequency,
      instructions: formData.instructions || undefined,
      isActive: formData.isActive,
    };

    if (editingMedication) {
      dispatch({ type: 'UPDATE_MEDICATION', payload: medication });
    } else {
      dispatch({ type: 'ADD_MEDICATION', payload: medication });
    }
    handleCloseDialog();
  };

  const handleLogMedication = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedMedicationForLog) return;

    const medicationLog: MedicationLog = {
      id: uuidv4(),
      userId: state.user!.id,
      medicationId: selectedMedicationForLog.id,
      timestamp: new Date().toISOString(),
      dosage: logFormData.dosage,
      notes: logFormData.notes || undefined,
    };

    dispatch({ type: 'ADD_MEDICATION_LOG', payload: medicationLog });
    handleCloseLogDialog();
  };

  const handleDelete = (id: string) => {
    dispatch({ type: 'DELETE_MEDICATION', payload: id });
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'insulin': return 'error';
      case 'oral': return 'primary';
      case 'other': return 'secondary';
      default: return 'default';
    }
  };

  const getTypeLabel = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  // Get today's medication logs
  const today = new Date();
  const todayLogs = state.medicationLogs.filter(log => {
    const logDate = new Date(log.timestamp);
    return logDate.toDateString() === today.toDateString();
  });

  // Get active medications
  const activeMedications = state.medications.filter(med => med.isActive);

  // Calculate adherence for today
  const medicationsTakenToday = new Set(todayLogs.map(log => log.medicationId)).size;
  const totalMedicationsToday = activeMedications.length;
  const adherencePercentage = totalMedicationsToday > 0
    ? (medicationsTakenToday / totalMedicationsToday) * 100
    : 0;

  // Sort medications by name
  const sortedMedications = [...state.medications].sort((a, b) => a.name.localeCompare(b.name));

  // Sort logs by timestamp (newest first)
  const sortedLogs = [...state.medicationLogs].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Medication Manager
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          Add Medication
        </Button>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Today's Summary */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Box sx={{ flex: '1 1 250px', minWidth: '200px' }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <MedicationIcon sx={{ color: 'primary.main', mr: 1 }} />
                  <Typography variant="h6">Today's Adherence</Typography>
                </Box>
                <Typography variant="h3" color="primary.main" gutterBottom>
                  {Math.round(adherencePercentage)}%
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {medicationsTakenToday} of {totalMedicationsToday} medications taken
                </Typography>
              </CardContent>
            </Card>
          </Box>

          <Box sx={{ flex: '1 1 250px', minWidth: '200px' }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Active Medications
                </Typography>
                <Typography variant="h3" color="primary.main" gutterBottom>
                  {activeMedications.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total active prescriptions
                </Typography>
              </CardContent>
            </Card>
          </Box>

          <Box sx={{ flex: '1 1 250px', minWidth: '200px' }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Doses Today
                </Typography>
                <Typography variant="h3" color="primary.main" gutterBottom>
                  {todayLogs.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total doses logged today
                </Typography>
              </CardContent>
            </Card>
          </Box>
        </Box>

        {/* Active Medications */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Active Medications
            </Typography>
            {activeMedications.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  No active medications
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={() => handleOpenDialog()}
                >
                  Add Your First Medication
                </Button>
              </Box>
            ) : (
              <List>
                {activeMedications.map((medication) => {
                  const takenToday = todayLogs.some(log => log.medicationId === medication.id);
                  return (
                    <ListItem key={medication.id} divider>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Typography variant="h6">
                              {medication.name}
                            </Typography>
                            <Chip
                              label={getTypeLabel(medication.type)}
                              color={getTypeColor(medication.type)}
                              size="small"
                            />
                            {takenToday && (
                              <Chip
                                icon={<TakenIcon />}
                                label="Taken Today"
                                color="success"
                                size="small"
                              />
                            )}
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              {medication.dosage} • {medication.frequency}
                            </Typography>
                            {medication.instructions && (
                              <Typography variant="body2" color="text.secondary">
                                {medication.instructions}
                              </Typography>
                            )}
                          </Box>
                        }
                      />
                      <ListItemSecondaryAction>
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          startIcon={<TakenIcon />}
                          onClick={() => handleOpenLogDialog(medication)}
                          sx={{ mr: 1 }}
                        >
                          Log Dose
                        </Button>
                        <IconButton
                          edge="end"
                          onClick={() => handleOpenDialog(medication)}
                          size="small"
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          edge="end"
                          onClick={() => handleDelete(medication.id)}
                          size="small"
                          color="error"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItem>
                  );
                })}
              </List>
            )}
          </CardContent>
        </Card>

        {/* All Medications (including inactive) */}
        {state.medications.length > activeMedications.length && (
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                All Medications
              </Typography>
              <List>
                {sortedMedications.map((medication) => (
                  <ListItem key={medication.id} divider>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Typography
                            variant="h6"
                            sx={{ opacity: medication.isActive ? 1 : 0.6 }}
                          >
                            {medication.name}
                          </Typography>
                          <Chip
                            label={getTypeLabel(medication.type)}
                            color={getTypeColor(medication.type)}
                            size="small"
                            sx={{ opacity: medication.isActive ? 1 : 0.6 }}
                          />
                          {!medication.isActive && (
                            <Chip
                              label="Inactive"
                              color="default"
                              size="small"
                            />
                          )}
                        </Box>
                      }
                      secondary={
                        <Box sx={{ opacity: medication.isActive ? 1 : 0.6 }}>
                          <Typography variant="body2" color="text.secondary">
                            {medication.dosage} • {medication.frequency}
                          </Typography>
                          {medication.instructions && (
                            <Typography variant="body2" color="text.secondary">
                              {medication.instructions}
                            </Typography>
                          )}
                        </Box>
                      }
                    />
                    <ListItemSecondaryAction>
                      <IconButton
                        edge="end"
                        onClick={() => handleOpenDialog(medication)}
                        size="small"
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        edge="end"
                        onClick={() => handleDelete(medication.id)}
                        size="small"
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        )}

        {/* Recent Medication Logs */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Recent Medication Logs
            </Typography>
            {sortedLogs.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  No medication logs yet
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Start by adding medications and logging doses
                </Typography>
              </Box>
            ) : (
              <List>
                {sortedLogs.slice(0, 10).map((log) => {
                  const medication = state.medications.find(med => med.id === log.medicationId);
                  if (!medication) return null;

                  return (
                    <ListItem key={log.id} divider>
                      <ListItemText
                        primary={
                          <Typography variant="h6">
                            {medication.name}
                          </Typography>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              {format(new Date(log.timestamp), 'MMM dd, yyyy • h:mm a')}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Dose: {log.dosage}
                            </Typography>
                            {log.notes && (
                              <Typography variant="body2" color="text.secondary">
                                Notes: {log.notes}
                              </Typography>
                            )}
                          </Box>
                        }
                      />
                    </ListItem>
                  );
                })}
              </List>
            )}
          </CardContent>
        </Card>
      </Box>

      {/* Add/Edit Medication Dialog */}
      <Dialog open={isDialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingMedication ? 'Edit Medication' : 'Add Medication'}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <TextField
                fullWidth
                label="Medication Name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                error={!!errors.name}
                helperText={errors.name}
                required
              />

              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <FormControl sx={{ flex: '1 1 200px', minWidth: '150px' }}>
                  <InputLabel>Type</InputLabel>
                  <Select
                    value={formData.type}
                    label="Type"
                    onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as 'insulin' | 'oral' | 'other' }))}
                  >
                    <MenuItem value="insulin">Insulin</MenuItem>
                    <MenuItem value="oral">Oral Medication</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  sx={{ flex: '1 1 200px', minWidth: '150px' }}
                  label="Dosage"
                  value={formData.dosage}
                  onChange={(e) => setFormData(prev => ({ ...prev, dosage: e.target.value }))}
                  error={!!errors.dosage}
                  helperText={errors.dosage || 'e.g., 10 units, 500mg, 1 tablet'}
                  required
                />
              </Box>

              <TextField
                fullWidth
                label="Frequency"
                value={formData.frequency}
                onChange={(e) => setFormData(prev => ({ ...prev, frequency: e.target.value }))}
                error={!!errors.frequency}
                helperText={errors.frequency || 'e.g., Twice daily, With meals, Every 8 hours'}
                required
              />

              <TextField
                fullWidth
                label="Instructions (Optional)"
                multiline
                rows={2}
                value={formData.instructions}
                onChange={(e) => setFormData(prev => ({ ...prev, instructions: e.target.value }))}
                placeholder="Special instructions, side effects to monitor, etc."
              />

              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isActive}
                    onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                  />
                }
                label="Active medication"
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editingMedication ? 'Update' : 'Add'} Medication
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Log Medication Dialog */}
      <Dialog open={isLogDialogOpen} onClose={handleCloseLogDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          Log Dose - {selectedMedicationForLog?.name}
        </DialogTitle>
        <form onSubmit={handleLogMedication}>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <TextField
                fullWidth
                label="Dosage"
                value={logFormData.dosage}
                onChange={(e) => setLogFormData(prev => ({ ...prev, dosage: e.target.value }))}
                helperText="Confirm the dose taken"
                required
              />

              <TextField
                fullWidth
                label="Notes (Optional)"
                multiline
                rows={3}
                value={logFormData.notes}
                onChange={(e) => setLogFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Any observations, side effects, or notes about this dose"
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseLogDialog}>Cancel</Button>
            <Button type="submit" variant="contained" color="success">
              Log Dose
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default MedicationManager;