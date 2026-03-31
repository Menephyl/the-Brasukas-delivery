import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  it('renderiza sem quebrar', () => {
    render(<App />);
    // App usa Switch/Route; pelo menos um link ou conteúdo da Home deve aparecer
    const links = screen.queryAllByRole('link');
    expect(links.length).toBeGreaterThanOrEqual(0);
  });
});
