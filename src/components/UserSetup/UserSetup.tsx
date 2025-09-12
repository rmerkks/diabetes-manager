import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Alert,
} from '@mui/material';
import { useApp } from '../../context/AppContext';
import { User } from '../../types';
import { v4 as uuidv4 } from 'uuid';

const UserSetup: React.FC = () => {
  const { dispatch } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    diabetesType: 'type1' as 'type1' | 'type2',
    diagnosisDate: '',
    targetGlucoseMin: 80,
    targetGlucoseMax: 180,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.diagnosisDate) {
      newErrors.diagnosisDate = 'Diagnosis date is required';
    }

    if (formData.targetGlucoseMin >= formData.targetGlucoseMax) {
      newErrors.targetGlucose = 'Minimum glucose must be less than maximum';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const user: User = {
      id: uuidv4(),
      name: formData.name,
      email: formData.email,
      diabetesType: formData.diabetesType,
      diagnosisDate: formData.diagnosisDate,
      targetGlucoseRange: {
        min: formData.targetGlucoseMin,
        max: formData.targetGlucoseMax,
      },
      createdAt: new Date().toISOString(),
    };

    dispatch({ type: 'SET_USER', payload: user });
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
      <Card sx={{ maxWidth: 600, width: '100%' }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom align="center" color="primary">
            Welcome to Diabetes Manager
          </Typography>
          <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 4 }}>
            Let's set up your profile to get started with managing your diabetes
          </Typography>

          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <TextField
                sx={{ flex: '1 1 300px', minWidth: '250px' }}
                label="Full Name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                error={!!errors.name}
                helperText={errors.name}
                required
              />
              <TextField
                sx={{ flex: '1 1 300px', minWidth: '250px' }}
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                error={!!errors.email}
                helperText={errors.email}
                required
              />
            </Box>
            
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <FormControl sx={{ flex: '1 1 300px', minWidth: '250px' }} required>
                <InputLabel>Diabetes Type</InputLabel>
                <Select
                  value={formData.diabetesType}
                  label="Diabetes Type"
                  onChange={(e) => handleInputChange('diabetesType', e.target.value)}
                >
                  <MenuItem value="type1">Type 1 Diabetes</MenuItem>
                  <MenuItem value="type2">Type 2 Diabetes</MenuItem>
                </Select>
              </FormControl>
              <TextField
                sx={{ flex: '1 1 300px', minWidth: '250px' }}
                label="Diagnosis Date"
                type="date"
                value={formData.diagnosisDate}
                onChange={(e) => handleInputChange('diagnosisDate', e.target.value)}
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
                  value={formData.targetGlucoseMin}
                  onChange={(e) => handleInputChange('targetGlucoseMin', parseInt(e.target.value) || 0)}
                  error={!!errors.targetGlucose}
                />
                <TextField
                  sx={{ flex: '1 1 200px', minWidth: '150px' }}
                  label="Maximum"
                  type="number"
                  value={formData.targetGlucoseMax}
                  onChange={(e) => handleInputChange('targetGlucoseMax', parseInt(e.target.value) || 0)}
                  error={!!errors.targetGlucose}
                />
              </Box>
              {errors.targetGlucose && (
                <Alert severity="error" sx={{ mt: 1 }}>
                  {errors.targetGlucose}
                </Alert>
              )}
            </Box>
            
            <Box>
              <Alert severity="info" sx={{ mb: 2 }}>
                <Typography variant="body2">
                  <strong>Type 1 Diabetes:</strong> Your body doesn't produce insulin. You'll need to track insulin doses and blood glucose levels carefully.
                </Typography>
              </Alert>
              <Alert severity="info">
                <Typography variant="body2">
                  <strong>Type 2 Diabetes:</strong> Your body doesn't use insulin effectively. You'll focus on diet, exercise, and may need oral medications or insulin.
                </Typography>
              </Alert>
            </Box>
            
            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              sx={{ mt: 2 }}
            >
              Complete Setup
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default UserSetup;
