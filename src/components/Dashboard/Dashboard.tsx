import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  Favorite as GlucoseIcon,
  Medication as MedicationIcon,
  Restaurant as FoodIcon,
  FitnessCenter as ExerciseIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  TrendingFlat as TrendingFlatIcon,
} from '@mui/icons-material';
import { useApp } from '../../context/AppContext';
import { format, startOfDay, endOfDay } from 'date-fns';
import GlucoseChart from './GlucoseChart';

const Dashboard: React.FC = () => {
  const { state } = useApp();

  if (!state.user) return null;

  // Calculate today's stats
  const today = new Date();
  const todayStart = startOfDay(today);
  const todayEnd = endOfDay(today);

  const todayGlucoseReadings = state.bloodGlucoseReadings.filter(reading => {
    const readingDate = new Date(reading.timestamp);
    return readingDate >= todayStart && readingDate <= todayEnd;
  });

  const todayMedicationLogs = state.medicationLogs.filter(log => {
    const logDate = new Date(log.timestamp);
    return logDate >= todayStart && logDate <= todayEnd;
  });

  const todayFoodEntries = state.foodEntries.filter(entry => {
    const entryDate = new Date(entry.timestamp);
    return entryDate >= todayStart && entryDate <= todayEnd;
  });

  const todayExerciseEntries = state.exerciseEntries.filter(entry => {
    const entryDate = new Date(entry.timestamp);
    return entryDate >= todayStart && entryDate <= todayEnd;
  });

  // Calculate averages and totals
  const averageGlucose = todayGlucoseReadings.length > 0
    ? todayGlucoseReadings.reduce((sum, reading) => sum + reading.value, 0) / todayGlucoseReadings.length
    : 0;

  const totalCarbs = todayFoodEntries.reduce((sum, entry) => sum + entry.carbs, 0);
  const totalExerciseMinutes = todayExerciseEntries.reduce((sum, entry) => sum + entry.duration, 0);

  // Get last glucose reading
  const lastGlucoseReading = state.bloodGlucoseReadings
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];

  // Determine glucose status
  const getGlucoseStatus = (value: number) => {
    if (value < state.user!.targetGlucoseRange.min) return { status: 'low', color: 'warning' as const };
    if (value > state.user!.targetGlucoseRange.max) return { status: 'high', color: 'error' as const };
    return { status: 'normal', color: 'success' as const };
  };

  const getGlucoseTrend = () => {
    if (todayGlucoseReadings.length < 2) return 'stable';
    const recent = todayGlucoseReadings.slice(-2);
    if (recent.length !== 2) return 'stable';
    if (recent[1].value > recent[0].value) return 'up';
    if (recent[1].value < recent[0].value) return 'down';
    return 'stable';
  };

  const glucoseTrend = getGlucoseTrend();
  const TrendIcon = glucoseTrend === 'up' ? TrendingUpIcon : 
                   glucoseTrend === 'down' ? TrendingDownIcon : TrendingFlatIcon;

  const StatCard: React.FC<{
    title: string;
    value: string | number;
    subtitle?: string;
    icon: React.ReactNode;
    color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
    progress?: number;
  }> = ({ title, value, subtitle, icon, color = 'primary', progress }) => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Box sx={{ color: `${color}.main`, mr: 2 }}>
            {icon}
          </Box>
          <Typography variant="h6" component="div">
            {title}
          </Typography>
        </Box>
        <Typography variant="h4" component="div" color={`${color}.main`} sx={{ mb: 1 }}>
          {value}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        )}
        {progress !== undefined && (
          <LinearProgress
            variant="determinate"
            value={progress}
            sx={{ mt: 2, height: 6, borderRadius: 3 }}
            color={color}
          />
        )}
      </CardContent>
    </Card>
  );

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Dashboard
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Welcome back, {state.user.name}! Here's your diabetes management overview for {format(today, 'EEEE, MMMM do')}.
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Top Row - Stats Cards */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Box sx={{ flex: '1 1 250px', minWidth: '200px' }}>
            <StatCard
              title="Blood Glucose"
              value={lastGlucoseReading ? `${lastGlucoseReading.value} mg/dL` : 'No readings'}
              subtitle={lastGlucoseReading ? format(new Date(lastGlucoseReading.timestamp), 'h:mm a') : 'Add a reading'}
              icon={<GlucoseIcon />}
              color={lastGlucoseReading ? getGlucoseStatus(lastGlucoseReading.value).color : 'primary'}
            />
          </Box>
          <Box sx={{ flex: '1 1 250px', minWidth: '200px' }}>
            <StatCard
              title="Today's Average"
              value={averageGlucose > 0 ? `${Math.round(averageGlucose)} mg/dL` : 'No data'}
              subtitle={`${todayGlucoseReadings.length} readings today`}
              icon={<TrendIcon />}
              color={averageGlucose > 0 ? getGlucoseStatus(averageGlucose).color : 'primary'}
            />
          </Box>
          <Box sx={{ flex: '1 1 250px', minWidth: '200px' }}>
            <StatCard
              title="Medications"
              value={`${todayMedicationLogs.length}/${state.medications.filter(m => m.isActive).length}`}
              subtitle="Taken today"
              icon={<MedicationIcon />}
              color="primary"
              progress={state.medications.filter(m => m.isActive).length > 0 
                ? (todayMedicationLogs.length / state.medications.filter(m => m.isActive).length) * 100 
                : 0}
            />
          </Box>
          <Box sx={{ flex: '1 1 250px', minWidth: '200px' }}>
            <StatCard
              title="Carbohydrates"
              value={`${Math.round(totalCarbs)}g`}
              subtitle={`${todayFoodEntries.length} meals logged`}
              icon={<FoodIcon />}
              color="primary"
            />
          </Box>
        </Box>

        {/* Second Row - Exercise and Target Range */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Box sx={{ flex: '1 1 250px', minWidth: '200px' }}>
            <StatCard
              title="Exercise"
              value={`${totalExerciseMinutes} min`}
              subtitle={`${todayExerciseEntries.length} activities`}
              icon={<ExerciseIcon />}
              color="primary"
            />
          </Box>
          <Box sx={{ flex: '1 1 250px', minWidth: '200px' }}>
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
                <Typography variant="body2" color="text.secondary">
                  {state.user.diabetesType === 'type1' 
                    ? 'Type 1 Diabetes - Monitor closely'
                    : 'Type 2 Diabetes - Focus on lifestyle'}
                </Typography>
              </CardContent>
            </Card>
          </Box>
        </Box>

        {/* Bottom Row - Chart and Quick Actions */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Box sx={{ flex: '1 1 400px', minWidth: '300px' }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Glucose Trends (Last 7 Days)
                </Typography>
                <GlucoseChart readings={state.bloodGlucoseReadings} targetRange={state.user.targetGlucoseRange} />
              </CardContent>
            </Card>
          </Box>
          <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quick Actions
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    • Log blood glucose reading
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    • Record medication taken
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    • Add food entry
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    • Log exercise activity
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Dashboard;
