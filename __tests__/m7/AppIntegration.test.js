import React from 'react';
import { Text } from 'react-native';
import { render, screen, fireEvent } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import App from '../../App';
import { ErrorBoundary } from '../../src/components/common/ErrorBoundary';

function BrokenChild({ shouldThrow }) {
  if (shouldThrow) throw new Error('Simulated crash');
  return <Text testID="healthy-child">OK</Text>;
}

describe('Module 7: Full App E2E Navigation & ErrorBoundary Recovery', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    AsyncStorage.__resetMockStorage();
    jest.clearAllMocks();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify([]),
    });
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  test('navigates across Home, Diary, Profile, More Modal, Wizard, and Chatbot Drawer', async () => {
    await render(<App />);

    // Home Dashboard + Water Intake visible
    expect(await screen.findByTestId('water-intake-card')).toBeTruthy();

    // Switch to Diary tab
    await fireEvent.press(screen.getByTestId('nav-tab-diary'));
    expect(await screen.findByTestId('btn-open-calendar')).toBeTruthy();

    // Switch to Profile tab
    await fireEvent.press(screen.getByTestId('nav-tab-profile'));
    expect(await screen.findByTestId('btn-ping-server')).toBeTruthy();

    // Open More Modal -> Launch 5-Step Biometrics Wizard
    await fireEvent.press(screen.getByTestId('nav-tab-more'));
    expect(await screen.findByTestId('more-settings-modal')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('more-btn-wizard'));
    expect(await screen.findByTestId('wizard-modal-card')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('wizard-btn-close'));

    // Open Clinical RAG Chatbot from floating FAB
    await fireEvent.press(screen.getByTestId('chatbot-floating-fab'));
    expect(await screen.findByTestId('chatbot-drawer')).toBeTruthy();
  });

  test('ErrorBoundary catches render crash and displays recovery UI', async () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

    await render(
      <ErrorBoundary>
        <BrokenChild shouldThrow />
      </ErrorBoundary>
    );

    expect(await screen.findByTestId('app-error-boundary')).toBeTruthy();
    expect(screen.getByTestId('btn-error-retry')).toBeTruthy();

    spy.mockRestore();
    warnSpy.mockRestore();
  });
});
