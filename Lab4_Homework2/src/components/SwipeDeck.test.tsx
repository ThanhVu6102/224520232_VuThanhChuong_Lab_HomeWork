import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_PROFILES } from '../data/defaultProfiles';
import { SwipeDeck } from './SwipeDeck';

describe('Lab 4 HW2 — SwipeDeck', () => {
  it('handles keyboard swipe queue, LIFO undo stack, and asymmetric derived score', async () => {
    const user = userEvent.setup();
    render(<SwipeDeck profiles={DEFAULT_PROFILES} persistApi={false} />);

    const stage = screen.getByRole('region', { name: /Swipe deck\. Use ArrowLeft/i });
    stage.focus();

    expect(screen.getByRole('heading', { level: 2, name: /Minh Anh/ })).toBeInTheDocument();
    expect(screen.getByTestId('score-value')).toHaveTextContent('0');

    // ArrowRight => LIKE (+10)
    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('score-value')).toHaveTextContent('10');
    expect(screen.getByRole('heading', { level: 2, name: /Gia Huy/ })).toBeInTheDocument();

    // ArrowLeft => PASS (-5 => total 5)
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByTestId('score-value')).toHaveTextContent('5');
    expect(screen.getByRole('heading', { level: 2, name: /Thảo Vy/ })).toBeInTheDocument();

    // ArrowUp => SUPER_LIKE (+20 => total 25)
    await user.keyboard('{ArrowUp}');
    expect(screen.getByTestId('score-value')).toHaveTextContent('25');

    // Backspace => LIFO undo restores Thảo Vy and reverts score to 5
    await user.keyboard('{Backspace}');
    expect(screen.getByTestId('score-value')).toHaveTextContent('5');
    expect(screen.getByRole('heading', { level: 2, name: /Thảo Vy/ })).toBeInTheDocument();
  });

  it('handles pointer drag gestures exceeding 50px threshold', () => {
    render(<SwipeDeck profiles={DEFAULT_PROFILES} persistApi={false} />);
    const stage = screen.getByRole('region', { name: /Swipe deck\. Use ArrowLeft/i });

    fireEvent.pointerDown(stage, { clientX: 100, clientY: 100 });
    fireEvent.pointerUp(stage, { clientX: 180, clientY: 100 });

    expect(screen.getByTestId('score-value')).toHaveTextContent('10');
    expect(screen.getByRole('heading', { level: 2, name: /Gia Huy/ })).toBeInTheDocument();
  });

  it('has zero automated accessibility violations', async () => {
    const { container } = render(<SwipeDeck profiles={DEFAULT_PROFILES} persistApi={false} />);
    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
