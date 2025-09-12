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

const MedicationManager: React.FC = () => {
  const { state, dispatch } = useApp();
  const [isMedicationDialogOpen, setIsMedicationDialogOpen] = useState(false);
  const [isLogDialogOpen, setIsLogDialogOpen] = useState(false);
  const [editingMedication, setEditingMedication] = useState<Medication | null>(null);
  const [selectedMedication, setSelectedMedication] = useState<Medication | null>(null);
  const [medicationFormData, setMedicationFormData] = useState({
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

  const handleOpenMedicationDialog = (medication?: Medication) => {
    if (medication) {
      setEditingMedication(medication);
      setMedicationFormData({
        name: medication.name,
        type: medication.type,
        dosage: medication.dosage,
        frequency: medication.frequency,
        instructions: medication.instructions || '',
        isActive: medication.isActive,
      });
    } else {
      setEditingMedication(null);
      setMedicationFormData({
        name: '',
        type: 'oral',
        dosage: '',
        frequency: '',
        instructions: '',
        isActive: true,
      });
    }
    setErrors({});
    setIsMedicationDialogOpen(true);
  };

  const handleOpenLogDialog = (medication: Medication) => {
    setSelectedMedication(medication);
    setLogFormData({
      dosage: medication.dosage,
      notes: '',
    });
    setIsLogDialogOpen(true);
  };

  const handleCloseDialogs = () => {
    setIsMedicationDialogOpen(false);
    setIsLogDialogOpen(false);
    setEditingMedication(null);
    setSelectedMedication(null);
    setMedicationFormData({
      name: '',
      type: 'oral',
      dosage: '',
      frequency: '',
      instructions: '',
      isActive: true,
    });
    setLogFormData({ dosage: '', notes: '' });
    setErrors({});
  };

  const validateMedicationForm = () => {
    const newErrors: Record<string, string> = {};

    if (!medicationFormData.name.trim()) {
      newErrors.name = 'Medication name is required';
    }
    if (!medicationFormData.dosage.trim()) {
      newErrors.dosage = 'Dosage is required';
    }
    if (!medicationFormData.frequency.trim()) {
      newErrors.frequency = 'Frequency is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleMedicationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateMedicationForm()) {
      return;
    }

    const medication: Medication = {
      id: editingMedication?.id || uuidv4(),
      userId: state.user!.id,
      name: medicationFormData.name,
      type: medicationFormData.type,
      dosage: medicationFormData.dosage,
      frequency: medicationFormData.frequency,
      instructions: medicationFormData.instructions || undefined,
      isActive: medicationFormData.isActive,
    };

    if (editingMedication) {
      dispatch({ type: 'UPDATE_MEDICATION', payload: medication });
    } else {
      dispatch({ type: 'ADD_MEDICATION', payload: medication });
    }

    handleCloseDialogs();
  };

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedMedication) return;

    const log: MedicationLog = {
      id: uuidv4(),
      userId: state.user!.id,
      medicationId: selectedMedication.id,
      timestamp: new Date().toISOString(),
      dosage: logFormData.dosage,
      notes: logFormData.notes || undefined,
    };

    dispatch({ type: 'ADD_MEDICATION_LOG', payload: log });
    handleCloseDialogs();
  };

  const handleDeleteMedication = (id: string) => {
    dispatch({ type: 'DELETE_MEDICATION', payload: id });
  };

  const getMedicationTypeColor = (type: string) => {
    switch (type) {
      case 'insulin': return 'error';
      case 'oral': return 'primary';
      default: return 'default';
    }
  };

  const getMedicationTypeLabel = (type: string) => {
    switch (type) {
      case 'insulin': return 'Insulin';
      case 'oral': return 'Oral Medication';
      default: return 'Other';
    }
  };

  // Get today's medication logs
  const today = new Date();
  const todayLogs = state.medicationLogs.filter(log => {
    const logDate = new Date(log.timestamp);
    return logDate.toDateString() === today.toDateString();
  });

  // Get active medications
  const activeMedications = state.medications.filter(med => med.isActive);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Medication Manager
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenMedicationDialog()}
        >
          Add Medication
        </Button>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Top Row - Summary Cards */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <MedicationIcon sx={{ color: 'primary.main', mr: 1 }} />
                  <Typography variant="h6">Today's Summary</Typography>
                </Box>
                <Typography variant="h3" color="primary.main" gutterBottom>
                  {todayLogs.length}/{activeMedications.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Medications Taken Today
                </Typography>
              </CardContent>
            </Card>
          </Box>

          <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Active Medications
                </Typography>
                <Typography variant="h3" color="primary.main" gutterBottom>
                  {activeMedications.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {activeMedications.filter(m => m.type === 'insulin').length} Insulin
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {activeMedications.filter(m => m.type === 'oral').length} Oral
                </Typography>
              </CardContent>
            </Card>
          </Box>

          <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quick Actions
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {activeMedications.slice(0, 3).map(medication => (
                    <Button
                      key={medication.id}
                      variant="outlined"
                      size="small"
                      onClick={() => handleOpenLogDialog(medication)}
                      startIcon={<TakenIcon />}
                    >
                      Log {medication.name}
                    </Button>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Box>
        </Box>

        {/* Medications List */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              My Medications
            </Typography>
            {state.medications.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  No medications added yet
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={() => handleOpenMedicationDialog()}
                >
                  Add Your First Medication
                </Button>
              </Box>
            ) : (
              <List>
                {state.medications.map((medication) => (
                  <ListItem key={medication.id} divider>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Typography variant="h6">
                            {medication.name}
                          </Typography>
                          <Chip
                            label={getMedicationTypeLabel(medication.type)}
                            color={getMedicationTypeColor(medication.type)}
                            size="small"
                          />
                          {!medication.isActive && (
                            <Chip label="Inactive" color="default" size="small" />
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
                      <IconButton
                        edge="end"
                        onClick={() => handleOpenMedicationDialog(medication)}
                        size="small"
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        edge="end"
                        onClick={() => handleDeleteMedication(medication.id)}
                        size="small"
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            )}
          </CardContent>
        </Card>
      </Box>

      {/* Add/Edit Medication Dialog */}
      <Dialog open={isMedicationDialogOpen} onClose={handleCloseDialogs} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingMedication ? 'Edit Medication' : 'Add Medication'}
        </DialogTitle>
        <form onSubmit={handleMedicationSubmit}>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <TextField
                  sx={{ flex: '1 1 200px', minWidth: '150px' }}
                  label="Medication Name"
                  value={medicationFormData.name}
                  onChange={(e) => setMedicationFormData(prev => ({ ...prev, name: e.target.value }))}
                  error={!!errors.name}
                  helperText={errors.name}
                  required
                />
                <FormControl sx={{ flex: '1 1 200px', minWidth: '150px' }} required>
                  <InputLabel>Type</InputLabel>
                  <Select
                    value={medicationFormData.type}
                    label="Type"
                    onChange={(e) => setMedicationFormData(prev => ({ ...prev, type: e.target.value as any }))}
                  >
                    <MenuItem value="oral">Oral Medication</MenuItem>
                    <MenuItem value="insulin">Insulin</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </Select>
                </FormControl>
              </Box>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <TextField
                  sx={{ flex: '1 1 200px', minWidth: '150px' }}
                  label="Dosage"
                  value={medicationFormData.dosage}
                  onChange={(e) => setMedicationFormData(prev => ({ ...prev, dosage: e.target.value }))}
                  error={!!errors.dosage}
                  helperText={errors.dosage}
                  required
                />
                <TextField
                  sx={{ flex: '1 1 200px', minWidth: '150px' }}
                  label="Frequency"
                  value={medicationFormData.frequency}
                  onChange={(e) => setMedicationFormData(prev => ({ ...prev, frequency: e.target.value }))}
                  error={!!errors.frequency}
                  helperText={errors.frequency}
                  required
                />
              </Box>
              <TextField
                fullWidth
                label="Instructions (Optional)"
                multiline
                rows={3}
                value={medicationFormData.instructions}
                onChange={(e) => setMedicationFormData(prev => ({ ...prev, instructions: e.target.value }))}
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={medicationFormData.isActive}
                    onChange={(e) => setMedicationFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                  />
                }
                label="Active"
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialogs}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editingMedication ? 'Update' : 'Add'} Medication
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Log Medication Dialog */}
      <Dialog open={isLogDialogOpen} onClose={handleCloseDialogs} maxWidth="sm" fullWidth>
        <DialogTitle>
          Log {selectedMedication?.name}
        </DialogTitle>
        <form onSubmit={handleLogSubmit}>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <TextField
                fullWidth
                label="Dosage Taken"
                value={logFormData.dosage}
                onChange={(e) => setLogFormData(prev => ({ ...prev, dosage: e.target.value }))}
                required
              />
              <TextField
                fullWidth
                label="Notes (Optional)"
                multiline
                rows={3}
                value={logFormData.notes}
                onChange={(e) => setLogFormData(prev => ({ ...prev, notes: e.target.value }))}
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialogs}>Cancel</Button>
            <Button type="submit" variant="contained">
              Log Medication
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default MedicationManager;
