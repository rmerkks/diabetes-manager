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
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  FitnessCenter as ExerciseIcon,
} from '@mui/icons-material';
import { useApp } from '../../context/AppContext';
import { ExerciseEntry } from '../../types';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';

const ExerciseTracker: React.FC = () => {
  const { state, dispatch } = useApp();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ExerciseEntry | null>(null);
  const [formData, setFormData] = useState({
    type: '',
    duration: '',
    intensity: 'moderate' as 'low' | 'moderate' | 'high',
    caloriesBurned: '',
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!state.user) return null;

  const handleOpenDialog = (entry?: ExerciseEntry) => {
    if (entry) {
      setEditingEntry(entry);
      setFormData({
        type: entry.type,
        duration: entry.duration.toString(),
        intensity: entry.intensity,
        caloriesBurned: entry.caloriesBurned?.toString() || '',
        notes: entry.notes || '',
      });
    } else {
      setEditingEntry(null);
      setFormData({
        type: '',
        duration: '',
        intensity: 'moderate',
        caloriesBurned: '',
        notes: '',
      });
    }
    setErrors({});
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingEntry(null);
    setFormData({
      type: '',
      duration: '',
      intensity: 'moderate',
      caloriesBurned: '',
      notes: '',
    });
    setErrors({});
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.type.trim()) {
      newErrors.type = 'Exercise type is required';
    }
    if (!formData.duration.trim()) {
      newErrors.duration = 'Duration is required';
    } else if (isNaN(parseFloat(formData.duration)) || parseFloat(formData.duration) <= 0) {
      newErrors.duration = 'Please enter a valid duration in minutes';
    }
    if (formData.caloriesBurned && (isNaN(parseFloat(formData.caloriesBurned)) || parseFloat(formData.caloriesBurned) < 0)) {
      newErrors.caloriesBurned = 'Please enter a valid calorie amount';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const entry: ExerciseEntry = {
      id: editingEntry?.id || uuidv4(),
      userId: state.user!.id,
      type: formData.type,
      duration: parseFloat(formData.duration),
      intensity: formData.intensity,
      caloriesBurned: formData.caloriesBurned ? parseFloat(formData.caloriesBurned) : undefined,
      timestamp: editingEntry?.timestamp || new Date().toISOString(),
      notes: formData.notes || undefined,
    };

    dispatch({ type: 'ADD_EXERCISE_ENTRY', payload: entry });
    handleCloseDialog();
  };

  const handleDelete = (id: string) => {
    // Note: We don't have DELETE_EXERCISE_ENTRY action yet, but we can add it
    console.log('Delete exercise entry:', id);
  };

  const getIntensityColor = (intensity: string) => {
    switch (intensity) {
      case 'low': return 'success';
      case 'moderate': return 'warning';
      case 'high': return 'error';
      default: return 'default';
    }
  };

  const getIntensityLabel = (intensity: string) => {
    return intensity.charAt(0).toUpperCase() + intensity.slice(1);
  };

  // Sort entries by timestamp (newest first)
  const sortedEntries = [...state.exerciseEntries].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  // Get today's entries
  const today = new Date();
  const todayEntries = sortedEntries.filter(entry => {
    const entryDate = new Date(entry.timestamp);
    return entryDate.toDateString() === today.toDateString();
  });

  // Calculate today's totals
  const todayMinutes = todayEntries.reduce((sum, entry) => sum + entry.duration, 0);
  const todayCalories = todayEntries.reduce((sum, entry) => sum + (entry.caloriesBurned || 0), 0);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Exercise Tracker
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          Add Exercise Entry
        </Button>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Today's Summary */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Box sx={{ flex: '1 1 250px', minWidth: '200px' }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <ExerciseIcon sx={{ color: 'primary.main', mr: 1 }} />
                  <Typography variant="h6">Today's Exercise</Typography>
                </Box>
                <Typography variant="h3" color="primary.main" gutterBottom>
                  {Math.round(todayMinutes)} min
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {todayEntries.length} exercise session{todayEntries.length !== 1 ? 's' : ''} today
                </Typography>
              </CardContent>
            </Card>
          </Box>

          <Box sx={{ flex: '1 1 250px', minWidth: '200px' }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Calories Burned
                </Typography>
                <Typography variant="h3" color="primary.main" gutterBottom>
                  {Math.round(todayCalories)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total calories burned today
                </Typography>
              </CardContent>
            </Card>
          </Box>

          <Box sx={{ flex: '1 1 250px', minWidth: '200px' }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Exercise Types
                </Typography>
                <Typography variant="h3" color="primary.main" gutterBottom>
                  {new Set(todayEntries.map(e => e.type)).size}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Different activities today
                </Typography>
              </CardContent>
            </Card>
          </Box>
        </Box>

        {/* Recent Exercise Entries */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Recent Exercise Entries
            </Typography>
            {sortedEntries.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  No exercise entries yet
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={() => handleOpenDialog()}
                >
                  Add Your First Exercise Entry
                </Button>
              </Box>
            ) : (
              <List>
                {sortedEntries.slice(0, 10).map((entry) => (
                  <ListItem key={entry.id} divider>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Typography variant="h6">
                            {entry.type}
                          </Typography>
                          <Chip
                            label={getIntensityLabel(entry.intensity)}
                            color={getIntensityColor(entry.intensity)}
                            size="small"
                          />
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            {format(new Date(entry.timestamp), 'MMM dd, yyyy • h:mm a')}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {entry.duration} minutes
                            {entry.caloriesBurned && ` • ${entry.caloriesBurned} calories burned`}
                          </Typography>
                          {entry.notes && (
                            <Typography variant="body2" color="text.secondary">
                              {entry.notes}
                            </Typography>
                          )}
                        </Box>
                      }
                    />
                    <ListItemSecondaryAction>
                      <IconButton
                        edge="end"
                        onClick={() => handleOpenDialog(entry)}
                        size="small"
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        edge="end"
                        onClick={() => handleDelete(entry.id)}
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

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingEntry ? 'Edit Exercise Entry' : 'Add Exercise Entry'}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <TextField
                fullWidth
                label="Exercise Type"
                value={formData.type}
                onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                error={!!errors.type}
                helperText={errors.type || 'e.g., Walking, Running, Swimming, Cycling'}
                required
              />
              
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <TextField
                  sx={{ flex: '1 1 200px', minWidth: '150px' }}
                  label="Duration (minutes)"
                  type="number"
                  value={formData.duration}
                  onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                  error={!!errors.duration}
                  helperText={errors.duration}
                  required
                />
                <FormControl sx={{ flex: '1 1 200px', minWidth: '150px' }}>
                  <InputLabel>Intensity</InputLabel>
                  <Select
                    value={formData.intensity}
                    label="Intensity"
                    onChange={(e) => setFormData(prev => ({ ...prev, intensity: e.target.value as any }))}
                  >
                    <MenuItem value="low">Low</MenuItem>
                    <MenuItem value="moderate">Moderate</MenuItem>
                    <MenuItem value="high">High</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <TextField
                fullWidth
                label="Calories Burned (Optional)"
                type="number"
                value={formData.caloriesBurned}
                onChange={(e) => setFormData(prev => ({ ...prev, caloriesBurned: e.target.value }))}
                error={!!errors.caloriesBurned}
                helperText={errors.caloriesBurned || 'Leave blank if unknown'}
              />

              <TextField
                fullWidth
                label="Notes (Optional)"
                multiline
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="How did you feel? Any observations about your blood glucose response?"
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editingEntry ? 'Update' : 'Add'} Exercise Entry
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default ExerciseTracker;
