import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LandingPage } from '../pages/LandingPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { SafeImage } from '../components/common/SafeImage';

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>
  );
}

describe('LexiQuest Frontend Components', () => {
  it('renders the Word Atlas landing page and core learning features', () => {
    renderWithProviders(<LandingPage />);
    expect(screen.getByRole('heading', { name: /Learn English by finding your way/i })).toBeInTheDocument();
    expect(screen.getByText(/108\+ cards/i)).toBeInTheDocument();
    expect(screen.getByText(/10 stages/i)).toBeInTheDocument();
  });

  it('validates an empty login form without exposing demo account controls', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);

    await user.click(screen.getByRole('button', { name: /Sign in/i }));
    expect(await screen.findByText(/Enter your email or username/i)).toBeInTheDocument();
    expect(screen.queryByText(/demo|seeded|fill student|fill admin/i)).not.toBeInTheDocument();
  });

  it('validates password mismatch on RegisterPage', async () => {
    const user = userEvent.setup();
    renderWithProviders(<RegisterPage />);

    await user.type(screen.getByPlaceholderText('Your display name'), 'Alex Tester');
    await user.type(screen.getByPlaceholderText('you@example.com'), 'alex@local.dev');
    await user.type(screen.getByPlaceholderText('At least 6 characters'), 'Secret123');
    await user.type(screen.getByPlaceholderText('Repeat password'), 'Different123');
    await user.click(screen.getByRole('button', { name: /Create Account/i }));

    expect(await screen.findByText(/Passwords do not match/i)).toBeInTheDocument();
  });

  it('SafeImage falls back gracefully to default SVG when image fails to load', () => {
    render(<SafeImage src="/images/missing.svg" alt="Test Vocab" />);
    const img = screen.getByAltText('Test Vocab') as HTMLImageElement;
    expect(img.src).toContain('/images/missing.svg');
    fireEvent.error(img);
    expect(img.src).toContain('/images/vocab/default.svg');
  });
});
