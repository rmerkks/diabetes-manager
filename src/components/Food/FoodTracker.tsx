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
  Restaurant as FoodIcon,
} from '@mui/icons-material';
import { useApp } from '../../context/AppContext';
import { FoodEntry } from '../../types';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';

const FoodTracker: React.FC = () => {
  const { state, dispatch } = useApp();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<FoodEntry | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    carbs: '',
    calories: '',
    protein: '',
    fat: '',
    fiber: '',
    mealType: 'breakfast' as 'breakfast' | 'lunch' | 'dinner' | 'snack',
    quantity: '',
    unit: 'serving',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!state.user) return null;

  const handleOpenDialog = (entry?: FoodEntry) => {
    if (entry) {
      setEditingEntry(entry);
      setFormData({
        name: entry.name,
        carbs: entry.carbs.toString(),
        calories: entry.calories.toString(),
        protein: entry.protein.toString(),
        fat: entry.fat.toString(),
        fiber: entry.fiber.toString(),
        mealType: entry.mealType,
        quantity: entry.quantity.toString(),
        unit: entry.unit,
      });
    } else {
      setEditingEntry(null);
      setFormData({
        name: '',
        carbs: '',
        calories: '',
        protein: '',
        fat: '',
        fiber: '',
        mealType: 'breakfast',
        quantity: '',
        unit: 'serving',
      });
    }
    setErrors({});
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingEntry(null);
    setFormData({
      name: '',
      carbs: '',
      calories: '',
      protein: '',
      fat: '',
      fiber: '',
      mealType: 'breakfast',
      quantity: '',
      unit: 'serving',
    });
    setErrors({});
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Food name is required';
    }
    if (!formData.carbs.trim()) {
      newErrors.carbs = 'Carbohydrates is required';
    } else if (isNaN(parseFloat(formData.carbs)) || parseFloat(formData.carbs) < 0) {
      newErrors.carbs = 'Please enter a valid carbohydrate amount';
    }
    if (!formData.calories.trim()) {
      newErrors.calories = 'Calories is required';
    } else if (isNaN(parseFloat(formData.calories)) || parseFloat(formData.calories) < 0) {
      newErrors.calories = 'Please enter a valid calorie amount';
    }
    if (!formData.quantity.trim()) {
      newErrors.quantity = 'Quantity is required';
    } else if (isNaN(parseFloat(formData.quantity)) || parseFloat(formData.quantity) <= 0) {
      newErrors.quantity = 'Please enter a valid quantity';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const entry: FoodEntry = {
      id: editingEntry?.id || uuidv4(),
      userId: state.user!.id,
      name: formData.name,
      carbs: parseFloat(formData.carbs),
      calories: parseFloat(formData.calories),
      protein: parseFloat(formData.protein) || 0,
      fat: parseFloat(formData.fat) || 0,
      fiber: parseFloat(formData.fiber) || 0,
      timestamp: editingEntry?.timestamp || new Date().toISOString(),
      mealType: formData.mealType,
      quantity: parseFloat(formData.quantity),
      unit: formData.unit,
    };

    dispatch({ type: editingEntry ? 'UPDATE_FOOD_ENTRY' : 'ADD_FOOD_ENTRY', payload: entry });
    handleCloseDialog();
  };

  const handleDelete = (id: string) => {
    dispatch({ type: 'DELETE_FOOD_ENTRY', payload: id });
  };

  const getMealTypeColor = (mealType: string) => {
    switch (mealType) {
      case 'breakfast': return 'primary';
      case 'lunch': return 'secondary';
      case 'dinner': return 'success';
      case 'snack': return 'warning';
      default: return 'default';
    }
  };

  const getMealTypeLabel = (mealType: string) => {
    return mealType.charAt(0).toUpperCase() + mealType.slice(1);
  };

  // Sort entries by timestamp (newest first)
  const sortedEntries = [...state.foodEntries].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  // Get today's entries
  const today = new Date();
  const todayEntries = sortedEntries.filter(entry => {
    const entryDate = new Date(entry.timestamp);
    return entryDate.toDateString() === today.toDateString();
  });

  // Calculate today's totals
  const todayCarbs = todayEntries.reduce((sum, entry) => sum + entry.carbs, 0);
  const todayCalories = todayEntries.reduce((sum, entry) => sum + entry.calories, 0);
  const todayProtein = todayEntries.reduce((sum, entry) => sum + entry.protein, 0);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Food & Nutrition Tracker
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          Add Food Entry
        </Button>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Today's Summary */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Box sx={{ flex: '1 1 250px', minWidth: '200px' }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <FoodIcon sx={{ color: 'primary.main', mr: 1 }} />
                  <Typography variant="h6">Today's Carbs</Typography>
                </Box>
                <Typography variant="h3" color="primary.main" gutterBottom>
                  {Math.round(todayCarbs)}g
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {todayEntries.length} food entries today
                </Typography>
              </CardContent>
            </Card>
          </Box>

          <Box sx={{ flex: '1 1 250px', minWidth: '200px' }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Today's Calories
                </Typography>
                <Typography variant="h3" color="primary.main" gutterBottom>
                  {Math.round(todayCalories)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total calories consumed
                </Typography>
              </CardContent>
            </Card>
          </Box>

          <Box sx={{ flex: '1 1 250px', minWidth: '200px' }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Today's Protein
                </Typography>
                <Typography variant="h3" color="primary.main" gutterBottom>
                  {Math.round(todayProtein)}g
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Protein intake
                </Typography>
              </CardContent>
            </Card>
          </Box>
        </Box>

        {/* Recent Food Entries */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Recent Food Entries
            </Typography>
            {sortedEntries.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  No food entries yet
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={() => handleOpenDialog()}
                >
                  Add Your First Food Entry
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
                            {entry.name}
                          </Typography>
                          <Chip
                            label={getMealTypeLabel(entry.mealType)}
                            color={getMealTypeColor(entry.mealType)}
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
                            {entry.quantity} {entry.unit} • {entry.carbs}g carbs • {entry.calories} cal
                          </Typography>
                          {entry.protein > 0 && (
                            <Typography variant="body2" color="text.secondary">
                              {entry.protein}g protein • {entry.fat}g fat • {entry.fiber}g fiber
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
          {editingEntry ? 'Edit Food Entry' : 'Add Food Entry'}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <TextField
                fullWidth
                label="Food Name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                error={!!errors.name}
                helperText={errors.name}
                required
              />
              
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <FormControl sx={{ flex: '1 1 200px', minWidth: '150px' }}>
                  <InputLabel>Meal Type</InputLabel>
                  <Select
                    value={formData.mealType}
                    label="Meal Type"
                    onChange={(e) => setFormData(prev => ({ ...prev, mealType: e.target.value as 'breakfast' | 'lunch' | 'dinner' | 'snack' }))}
                  >
                    <MenuItem value="breakfast">Breakfast</MenuItem>
                    <MenuItem value="lunch">Lunch</MenuItem>
                    <MenuItem value="dinner">Dinner</MenuItem>
                    <MenuItem value="snack">Snack</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  sx={{ flex: '1 1 200px', minWidth: '150px' }}
                  label="Quantity"
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData(prev => ({ ...prev, quantity: e.target.value }))}
                  error={!!errors.quantity}
                  helperText={errors.quantity}
                  required
                />
                <TextField
                  sx={{ flex: '1 1 200px', minWidth: '150px' }}
                  label="Unit"
                  value={formData.unit}
                  onChange={(e) => setFormData(prev => ({ ...prev, unit: e.target.value }))}
                />
              </Box>

              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <TextField
                  sx={{ flex: '1 1 200px', minWidth: '150px' }}
                  label="Carbohydrates (g)"
                  type="number"
                  value={formData.carbs}
                  onChange={(e) => setFormData(prev => ({ ...prev, carbs: e.target.value }))}
                  error={!!errors.carbs}
                  helperText={errors.carbs}
                  required
                />
                <TextField
                  sx={{ flex: '1 1 200px', minWidth: '150px' }}
                  label="Calories"
                  type="number"
                  value={formData.calories}
                  onChange={(e) => setFormData(prev => ({ ...prev, calories: e.target.value }))}
                  error={!!errors.calories}
                  helperText={errors.calories}
                  required
                />
              </Box>

              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <TextField
                  sx={{ flex: '1 1 200px', minWidth: '150px' }}
                  label="Protein (g)"
                  type="number"
                  value={formData.protein}
                  onChange={(e) => setFormData(prev => ({ ...prev, protein: e.target.value }))}
                />
                <TextField
                  sx={{ flex: '1 1 200px', minWidth: '150px' }}
                  label="Fat (g)"
                  type="number"
                  value={formData.fat}
                  onChange={(e) => setFormData(prev => ({ ...prev, fat: e.target.value }))}
                />
                <TextField
                  sx={{ flex: '1 1 200px', minWidth: '150px' }}
                  label="Fiber (g)"
                  type="number"
                  value={formData.fiber}
                  onChange={(e) => setFormData(prev => ({ ...prev, fiber: e.target.value }))}
                />
              </Box>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editingEntry ? 'Update' : 'Add'} Food Entry
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default FoodTracker;
