
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, test, expect } from 'vitest';

import LandingPage from '../pages/LandingPage.jsx';
import Dashboard from '../pages/Dashboard.jsx';
import Results from '../pages/Results.jsx';

describe('Frontend Components', () => {
  test('LandingPage renders title and Analyze Resume CTA', () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    );

    expect(
      screen.getByText(/AI Resume–JD Evidence Matcher/i)
    ).toBeInTheDocument();

    expect(
      screen.getByRole('link', { name: /Analyze Resume/i })
    ).toHaveAttribute('href', '/dashboard');
  });

  test('Dashboard shows validation error when inputs are too short', () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    const analyzeBtn = screen.getByRole('button', {
      name: /Analyze Match/i,
    });

    fireEvent.click(analyzeBtn);

    expect(screen.getByRole('alert')).toHaveTextContent(
      /Resume text must be at least 50 characters/i
    );
  });

  test('Results renders JD Match Estimate and filters requirements', () => {
    const mockState = {
      analysis: {
        jobTitle: 'Frontend Developer',
        overallSummary: 'Strong React experience.',
        matchPercentage: 50,
        summaryCounts: {
          total: 2,
          matched: 1,
          weak: 0,
          hidden: 0,
          missing: 1,
        },
        requirements: [
          {
            name: 'React.js',
            description: 'React UI development',
            status: 'Matched',
            evidence: 'Built React SPA',
            evidenceType: 'project',
            reason: 'Project evidence present',
            suggestion: 'Mention hooks architecture.',
          },
          {
            name: 'GraphQL',
            description: 'GraphQL API queries',
            status: 'Missing',
            evidence: '',
            evidenceType: null,
            reason: 'Not found in resume',
            suggestion: 'Learn GraphQL basics if targeting this role.',
          },
        ],
        strengths: ['React.js'],
        skillGaps: ['GraphQL'],
        improvementPriorities: ['GraphQL'],
        generalSuggestions: ['Keep formatting clean.'],
      },
      resumeText: 'Built React SPA',
      jdText: 'Need React.js and GraphQL',
      isSaved: false,
    };

    render(
      <MemoryRouter
        initialEntries={[
          { pathname: '/results', state: mockState },
        ]}
      >
        <Routes>
          <Route path="/results" element={<Results />} />
        </Routes>
      </MemoryRouter>
    );

    // Verify the initial Results page.
    expect(screen.getByText('50%')).toBeInTheDocument();
    expect(screen.getByText('Frontend Developer')).toBeInTheDocument();

    expect(
      screen.getAllByText('React.js').length
    ).toBeGreaterThan(0);

    expect(
      screen.getAllByText('GraphQL').length
    ).toBeGreaterThan(0);

    // Filter to Missing requirements only.
    fireEvent.click(
      screen.getByRole('button', { name: 'Missing' })
    );

    // Matched requirement should disappear.
    expect(
      screen.queryByText('React UI development')
    ).not.toBeInTheDocument();

    // Missing requirement should remain visible.
    expect(
      screen.getByText('GraphQL API queries')
    ).toBeInTheDocument();
  });
});
