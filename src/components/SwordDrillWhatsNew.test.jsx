import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import SwordDrillWhatsNew, { RELEASE_ID, WhatsNewTeaser } from './SwordDrillWhatsNew';

const key = 'sd-whats-new';

beforeEach(() => localStorage.removeItem(key));
afterEach(() => localStorage.removeItem(key));

test('opening updates hides the home teaser, even after remounting', () => {
  const onOpen = jest.fn();
  const { unmount } = render(<WhatsNewTeaser onOpen={onOpen} />);
  fireEvent.click(screen.getByRole('button', { name: 'View updates' }));
  expect(onOpen).toHaveBeenCalledTimes(1);
  expect(screen.queryByText('View updates')).not.toBeInTheDocument();
  expect(localStorage.getItem(key)).toBe(RELEASE_ID);
  unmount();
  render(<WhatsNewTeaser onOpen={onOpen} />);
  expect(screen.queryByText('View updates')).not.toBeInTheDocument();
});

test('opening the full updates page from the menu also hides the home teaser', () => {
  const { unmount } = render(<SwordDrillWhatsNew onBack={jest.fn()} onNavigate={jest.fn()} />);
  expect(localStorage.getItem(key)).toBe(RELEASE_ID);
  unmount();
  render(<WhatsNewTeaser onOpen={jest.fn()} />);
  expect(screen.queryByText('View updates')).not.toBeInTheDocument();
});

test('the teaser appears again for an unviewed release', () => {
  localStorage.setItem(key, 'previous-release');
  render(<WhatsNewTeaser onOpen={jest.fn()} />);
  expect(screen.getByRole('button', { name: 'View updates' })).toBeInTheDocument();
});
