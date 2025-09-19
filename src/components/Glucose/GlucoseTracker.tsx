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
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Favorite as GlucoseIcon,
} from '@mui/icons-material';
import { useApp } from '../../context/AppContext';
import { BloodGlucoseReading } from '../../types';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';

const GlucoseTracker: React.FC = () => {
  const { state, dispatch } = useApp();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingReading, setEditingReading] = useState<BloodGlucoseReading | null>(null);
  const [formData, setFormData] = useState<{
    value: string;
    mealType: 'before_breakfast' | 'after_breakfast' | 'before_lunch' | 'after_lunch' | 'before_dinner' | 'after_dinner' | 'bedtime' | 'other' | '';
    notes: string;
  }>({
    value: '',
    mealType: '',
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!state.user) return null;

  const handleOpenDialog = (reading?: BloodGlucoseReading) => {
    if (reading) {
      setEditingReading(reading);
      setFormData({
        value: reading.value.toString(),
        mealType: reading.mealType || '',
        notes: reading.notes || '',
      });
    } else {
      setEditingReading(null);
      setFormData({
        value: '',
        mealType: '',
        notes: '',
      });
    }
    setErrors({});
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingReading(null);
    setFormData({ value: '', mealType: '', notes: '' });
    setErrors({});
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.value.trim()) {
      newErrors.value = 'Glucose value is required';
    } else {
      const value = parseFloat(formData.value);
      if (isNaN(value) || value < 20 || value > 600) {
        newErrors.value = 'Please enter a valid glucose value (20-600 mg/dL)';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const reading: BloodGlucoseReading = {
      id: editingReading?.id || uuidv4(),
      userId: state.user!.id,
      value: parseFloat(formData.value),
      timestamp: editingReading?.timestamp || new Date().toISOString(),
      mealType: formData.mealType ? formData.mealType : undefined,
      notes: formData.notes || undefined,
    };

    if (editingReading) {
      dispatch({ type: 'UPDATE_GLUCOSE_READING', payload: reading });
    } else {
      dispatch({ type: 'ADD_GLUCOSE_READING', payload: reading });
    }

    handleCloseDialog();
  };

  const handleDelete = (id: string) => {
    dispatch({ type: 'DELETE_GLUCOSE_READING', payload: id });
  };

  const getGlucoseStatus = (value: number) => {
    if (value < state.user!.targetGlucoseRange.min) {
      return { status: 'Low', color: 'warning' as const };
    }
    if (value > state.user!.targetGlucoseRange.max) {
      return { status: 'High', color: 'error' as const };
    }
    return { status: 'Normal', color: 'success' as const };
  };

  const getMealTypeLabel = (mealType?: string) => {
    const labels: Record<string, string> = {
      before_breakfast: 'Before Breakfast',
      after_breakfast: 'After Breakfast',
      before_lunch: 'Before Lunch',
      after_lunch: 'After Lunch',
      before_dinner: 'Before Dinner',
      after_dinner: 'After Dinner',
      bedtime: 'Bedtime',
      other: 'Other',
    };
    return mealType ? labels[mealType] || mealType : 'Not specified';
  };

  // Sort readings by timestamp (newest first)
  const sortedReadings = [...state.bloodGlucoseReadings].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  // Get today's readings
  const today = new Date();
  const todayReadings = sortedReadings.filter(reading => {
    const readingDate = new Date(reading.timestamp);
    return readingDate.toDateString() === today.toDateString();
  });

  // Calculate today's average
  const todayAverage = todayReadings.length > 0
    ? todayReadings.reduce((sum, reading) => sum + reading.value, 0) / todayReadings.length
    : 0;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Blood Glucose Tracker
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          Add Reading
        </Button>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Top Row - Summary Cards */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <GlucoseIcon sx={{ color: 'primary.main', mr: 1 }} />
                  <Typography variant="h6">Today's Summary</Typography>
                </Box>
                <Typography variant="h3" color="primary.main" gutterBottom>
                  {todayAverage > 0 ? Math.round(todayAverage) : '--'}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Average Glucose (mg/dL)
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {todayReadings.length} reading{todayReadings.length !== 1 ? 's' : ''} today
                </Typography>
              </CardContent>
            </Card>
          </Box>

          <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Target Range
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Chip
                    label={`${state.user.targetGlucoseRange.min}-${state.user.targetGlucoseRange.max} mg/dL`}
                    color="primary"
                    variant="outlined"
                  />
                </Box>
                <Alert severity="info" sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    Keep your glucose levels within this range for optimal diabetes management.
                  </Typography>
                </Alert>
              </CardContent>
            </Card>
          </Box>

          <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quick Stats
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Total Readings: {state.bloodGlucoseReadings.length}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  This Week: {sortedReadings.filter(r => {
                    const weekAgo = new Date();
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return new Date(r.timestamp) > weekAgo;
                  }).length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Last Reading: {sortedReadings.length > 0 
                    ? format(new Date(sortedReadings[0].timestamp), 'MMM dd, h:mm a')
                    : 'None'
                  }
                </Typography>
              </CardContent>
            </Card>
          </Box>
        </Box>

        {/* Recent Readings */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Recent Readings
            </Typography>
            {sortedReadings.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  No glucose readings yet
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={() => handleOpenDialog()}
                >
                  Add Your First Reading
                </Button>
              </Box>
            ) : (
              <List>
                {sortedReadings.slice(0, 10).map((reading) => {
                  const status = getGlucoseStatus(reading.value);
                  return (
                    <ListItem key={reading.id} divider>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Typography variant="h6">
                              {reading.value} mg/dL
                            </Typography>
                            <Chip
                              label={status.status}
                              color={status.color}
                              size="small"
                            />
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              {format(new Date(reading.timestamp), 'MMM dd, yyyy • h:mm a')}
                            </Typography>
                            {reading.mealType && (
                              <Typography variant="body2" color="text.secondary">
                                {getMealTypeLabel(reading.mealType)}
                              </Typography>
                            )}
                            {reading.notes && (
                              <Typography variant="body2" color="text.secondary">
                                {reading.notes}
                              </Typography>
                            )}
                          </Box>
                        }
                      />
                      <ListItemSecondaryAction>
                        <IconButton
                          edge="end"
                          onClick={() => handleOpenDialog(reading)}
                          size="small"
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          edge="end"
                          onClick={() => handleDelete(reading.id)}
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
      </Box>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingReading ? 'Edit Glucose Reading' : 'Add Glucose Reading'}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <TextField
                  sx={{ flex: '1 1 200px', minWidth: '150px' }}
                  label="Glucose Value (mg/dL)"
                  type="number"
                  value={formData.value}
                  onChange={(e) => setFormData(prev => ({ ...prev, value: e.target.value }))}
                  error={!!errors.value}
                  helperText={errors.value}
                  required
                  inputProps={{ min: 20, max: 600 }}
                />
                <FormControl sx={{ flex: '1 1 200px', minWidth: '150px' }}>
                  <InputLabel>Meal Type (Optional)</InputLabel>
                  <Select
                    value={formData.mealType}
                    label="Meal Type (Optional)"
                    onChange={(e) => setFormData(prev => ({ ...prev, mealType: e.target.value }))}
                  >
                    <MenuItem value="">Not specified</MenuItem>
                    <MenuItem value="before_breakfast">Before Breakfast</MenuItem>
                    <MenuItem value="after_breakfast">After Breakfast</MenuItem>
                    <MenuItem value="before_lunch">Before Lunch</MenuItem>
                    <MenuItem value="after_lunch">After Lunch</MenuItem>
                    <MenuItem value="before_dinner">Before Dinner</MenuItem>
                    <MenuItem value="after_dinner">After Dinner</MenuItem>
                    <MenuItem value="bedtime">Bedtime</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </Select>
                </FormControl>
              </Box>
              <TextField
                fullWidth
                label="Notes (Optional)"
                multiline
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editingReading ? 'Update' : 'Add'} Reading
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default GlucoseTracker;
