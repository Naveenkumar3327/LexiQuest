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
  it('renders LandingPage hero and core module cards', () => {
    renderWithProviders(<LandingPage />);
    expect(screen.getByText(/Learn English Through/i)).toBeInTheDocument();
    expect(screen.getByText(/108\+ Picture Vocabulary Cards/i)).toBeInTheDocument();
    expect(screen.getByText(/10-Stage Treasure Hunt/i)).toBeInTheDocument();
  });

  it('validates empty login form submission and fills demo student credentials', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);

    await user.click(screen.getByRole('button', { name: /Sign In/i }));
    expect(await screen.findByText(/Please enter a valid email address/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Fill Student/i }));
    expect(screen.getByPlaceholderText('student@local.dev')).toHaveValue('student@local.dev');
  });

  it('validates password mismatch on RegisterPage', async () => {
    const user = userEvent.setup();
    renderWithProviders(<RegisterPage />);

    await user.type(screen.getByPlaceholderText('Alex Explorer'), 'Alex Tester');
    await user.type(screen.getByPlaceholderText('alex@local.dev'), 'alex@local.dev');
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
