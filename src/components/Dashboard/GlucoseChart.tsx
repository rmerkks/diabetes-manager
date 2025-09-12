import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { format, subDays, startOfDay } from 'date-fns';
import { BloodGlucoseReading } from '../../types';

interface GlucoseChartProps {
  readings: BloodGlucoseReading[];
  targetRange: { min: number; max: number };
}

const GlucoseChart: React.FC<GlucoseChartProps> = ({ readings, targetRange }) => {
  // Get last 7 days of data
  const endDate = new Date();
  
  // Group readings by day and calculate daily averages
  const dailyData = [];
  for (let i = 0; i < 7; i++) {
    const date = startOfDay(subDays(endDate, 6 - i));
    const dayReadings = readings.filter(reading => {
      const readingDate = startOfDay(new Date(reading.timestamp));
      return readingDate.getTime() === date.getTime();
    });
    
    const averageGlucose = dayReadings.length > 0
      ? dayReadings.reduce((sum, reading) => sum + reading.value, 0) / dayReadings.length
      : null;
    
    dailyData.push({
      date: format(date, 'MMM dd'),
      fullDate: date,
      average: averageGlucose,
      readings: dayReadings.length,
    });
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div style={{
          backgroundColor: 'white',
          border: '1px solid #ccc',
          borderRadius: '4px',
          padding: '10px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <p style={{ margin: 0, fontWeight: 'bold' }}>{label}</p>
          <p style={{ margin: 0, color: '#1976d2' }}>
            Average: {data.average ? `${Math.round(data.average)} mg/dL` : 'No readings'}
          </p>
          <p style={{ margin: 0, color: '#666' }}>
            Readings: {data.readings}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={dailyData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis 
          dataKey="date" 
          stroke="#666"
          fontSize={12}
        />
        <YAxis 
          stroke="#666"
          fontSize={12}
          domain={[Math.max(0, targetRange.min - 50), targetRange.max + 50]}
        />
        <Tooltip content={<CustomTooltip />} />
        
        {/* Target range reference lines */}
        <ReferenceLine 
          y={targetRange.min} 
          stroke="#2e7d32" 
          strokeDasharray="5 5" 
        />
        <ReferenceLine 
          y={targetRange.max} 
          stroke="#2e7d32" 
          strokeDasharray="5 5" 
        />
        
        <Line
          type="monotone"
          dataKey="average"
          stroke="#1976d2"
          strokeWidth={3}
          dot={{ fill: '#1976d2', strokeWidth: 2, r: 4 }}
          activeDot={{ r: 6, stroke: '#1976d2', strokeWidth: 2 }}
          connectNulls={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default GlucoseChart;
