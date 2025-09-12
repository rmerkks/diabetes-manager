import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

// Mock ESM-only uuid package for CRA/Jest compatibility
jest.mock('uuid', () => ({ v4: () => 'test-uuid' }));

test('renders User Setup heading by default', () => {
  render(<App />);
  // With no user configured, the app shows the UserSetup screen
  expect(
    screen.getByText(/Welcome to Diabetes Manager/i)
  ).toBeInTheDocument();
});
