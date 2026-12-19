import React from 'react';
import { render, screen } from '@testing-library/react';
import CorrectToast from './CorrectToast';
import IncorrectToast from './IncorrectToast';

describe.each([
  ['correct', CorrectToast, 12],
  ['incorrect', IncorrectToast, -9],
])('%s quiz feedback', (_name, Toast, points) => {
  test('reveals the complete scripture reference only when feedback is shown', () => {
    const { rerender } = render(<Toast show={false} points={points} verseReference="John 3:16" />);
    expect(screen.queryByText('Scripture: John 3:16')).not.toBeInTheDocument();
    rerender(<Toast show points={points} verseReference="John 3:16" />);
    expect(screen.getByRole('status')).toHaveTextContent('Scripture: John 3:16');
    rerender(<Toast show={false} points={points} verseReference="John 3:16" />);
    expect(screen.queryByText('Scripture: John 3:16')).not.toBeInTheDocument();
    rerender(<Toast show points={points} verseReference="Psalm 119:105" />);
    expect(screen.getByRole('status')).toHaveTextContent('Scripture: Psalm 119:105');
  });

  test('does not show an empty reference label', () => {
    render(<Toast show points={points} />);
    expect(screen.queryByText(/Scripture:/)).not.toBeInTheDocument();
  });
});
