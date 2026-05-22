/**
 * Component rendering tests for key UI components.
 * Uses LanguageProvider with 'en' locale for consistent English text.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import CountdownTimer from '../components/CountdownTimer';
import WinnerBanner from '../components/WinnerBanner';
import StatsPanel from '../components/StatsPanel';
import RulesSection from '../components/RulesSection';
import Footer from '../components/Footer';
import Header from '../components/Header';
import { LanguageProvider } from '../i18n/LanguageContext';
import { GameState, RetweetEvent, GamePhase, ConnectionStatus } from '../types';

/** Helper to wrap components with LanguageProvider in English locale */
function renderWithI18n(ui: React.ReactElement) {
  localStorage.setItem('t7pm-locale', 'en');
  return render(ui, { wrapper: LanguageProvider });
}

beforeEach(() => {
  localStorage.setItem('t7pm-locale', 'en');
});

afterEach(() => {
  cleanup();
  localStorage.removeItem('t7pm-locale');
});

/** Helper to create a default game state */
function createMockState(overrides: Partial<GameState> = {}): GameState {
  return {
    phase: 'running' as GamePhase,
    countdownSeconds: 1800,
    totalRetweets: 0,
    participantCount: 0,
    prizePool: 100,
    prizeCap: 2000,
    lastRetweeter: null,
    recentRetweets: [],
    timeSinceLastRT: 0,
    addTimePerRT: 300,
    initialCountdown: 1800,
    initialPrize: 100,
    prizeIncrementRTs: 100,
    prizeIncrementAmount: 50,
    deadline: Date.now() / 1000 + 1800,
    graceStart: 0,
    graceRemaining: 0,
    tweetId: '123',
    tweetText: 'Test tweet',
    tweetUserName: 'T7PM',
    tweetUserScreenName: 'T7PMCOM',
    tweetUserImage: '',
    tweetUserVerified: true,
    tweetViewCount: 100,
    tweetFavoriteCount: 10,
    tweetUrl: 'https://x.com/T7PMCOM/status/123',
    ...overrides,
  };
}

describe('CountdownTimer', () => {
  it('should display "TIME REMAINING" when game is running', () => {
    const state = createMockState();
    renderWithI18n(<CountdownTimer state={state} newRTEvent={false} />);
    expect(screen.getByText('⏱ TIME REMAINING')).toBeInTheDocument();
  });

  it('should display "GAME OVER" when game has ended', () => {
    const state = createMockState({ phase: 'ended' });
    renderWithI18n(<CountdownTimer state={state} newRTEvent={false} />);
    expect(screen.getByText('🏆 GAME OVER')).toBeInTheDocument();
  });

  it('should display correct digits for 15:01', () => {
    const state = createMockState({ countdownSeconds: 901 });
    renderWithI18n(<CountdownTimer state={state} newRTEvent={false} />);
    const ones = screen.getAllByText('1');
    expect(ones.length).toBe(2);
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('should display digits for 30:00 (initial countdown)', () => {
    const state = createMockState({ countdownSeconds: 1800 });
    renderWithI18n(<CountdownTimer state={state} newRTEvent={false} />);
    const allZeros = screen.getAllByText('0');
    expect(allZeros.length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('should display critical warning when countdown < 5 min', () => {
    const state = createMockState({ countdownSeconds: 240 });
    renderWithI18n(<CountdownTimer state={state} newRTEvent={false} />);
    expect(screen.getByText('⚠️ HURRY! Clock is running low!')).toBeInTheDocument();
  });

  it('should display normal sub-label when countdown > 5 min', () => {
    const state = createMockState({ countdownSeconds: 600 });
    renderWithI18n(<CountdownTimer state={state} newRTEvent={false} />);
    expect(screen.getByText('Each RT adds 5 minutes to the clock')).toBeInTheDocument();
  });
});

describe('WinnerBanner', () => {
  it('should not render when there is no last retweeter', () => {
    const state = createMockState();
    const { container } = renderWithI18n(<WinnerBanner state={state} />);
    expect(container.innerHTML).toBe('');
  });

  it('should show "CURRENT LEADER" when game is running', () => {
    const lastRetweeter: RetweetEvent = {
      id: 'rt_1', username: 'TestUser', displayName: 'Test User',
      avatarUrl: 'https://example.com/avatar.png', timestamp: Date.now(),
    };
    const state = createMockState({ lastRetweeter });
    renderWithI18n(<WinnerBanner state={state} />);
    expect(screen.getByText('CURRENT LEADER')).toBeInTheDocument();
    expect(screen.getByText('Test User')).toBeInTheDocument();
  });

  it('should show "WINNER" when game has ended', () => {
    const lastRetweeter: RetweetEvent = {
      id: 'rt_1', username: 'WinnerUser', displayName: 'Winner User',
      avatarUrl: 'https://example.com/avatar.png', timestamp: Date.now(),
    };
    const state = createMockState({ phase: 'ended', lastRetweeter });
    renderWithI18n(<WinnerBanner state={state} />);
    expect(screen.getByText('🏆 WINNER')).toBeInTheDocument();
  });
});

describe('StatsPanel', () => {
  it('should display total retweets', () => {
    const state = createMockState({ totalRetweets: 42 });
    renderWithI18n(<StatsPanel state={state} />);
    expect(screen.getByText('42')).toBeInTheDocument();
  });

  it('should display prize pool', () => {
    const state = createMockState({ prizePool: 150 });
    renderWithI18n(<StatsPanel state={state} />);
    expect(screen.getByText('150 USDT')).toBeInTheDocument();
  });

  it('should display dash when no last retweeter', () => {
    const state = createMockState();
    renderWithI18n(<StatsPanel state={state} />);
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('should display time since last RT', () => {
    const lastRetweeter: RetweetEvent = {
      id: 'rt_1', username: 'TestUser', displayName: 'Test User',
      avatarUrl: 'https://example.com/avatar.png', timestamp: Date.now() - 30 * 1000,
    };
    const state = createMockState({ lastRetweeter, timeSinceLastRT: 30 });
    renderWithI18n(<StatsPanel state={state} />);
    expect(screen.getByText('30s ago')).toBeInTheDocument();
  });
});

describe('RulesSection', () => {
  it('should display "HOW IT WORKS" header', () => {
    renderWithI18n(<RulesSection tweetUrl="https://x.com/T7PMCOM/status/123" />);
    expect(screen.getByText('📜 HOW IT WORKS')).toBeInTheDocument();
  });

  it('should display all three rules', () => {
    renderWithI18n(<RulesSection tweetUrl="https://x.com/T7PMCOM/status/123" />);
    expect(screen.getByText('Countdown')).toBeInTheDocument();
    expect(screen.getByText('Winner Selection')).toBeInTheDocument();
    expect(screen.getByText('Prize Pool Growth')).toBeInTheDocument();
  });

  it('should display participation requirements', () => {
    renderWithI18n(<RulesSection tweetUrl="https://x.com/T7PMCOM/status/123" />);
    expect(screen.getByText('Participation Requirements')).toBeInTheDocument();
  });

  it('should display prize tiers', () => {
    renderWithI18n(<RulesSection tweetUrl="https://x.com/T7PMCOM/status/123" />);
    expect(screen.getByText('Prize Tiers')).toBeInTheDocument();
  });
});

describe('Header', () => {
  it('should display "LIVE" badge when connected', () => {
    renderWithI18n(<Header connectionStatus="connected" />);
    expect(screen.getByText('LIVE')).toBeInTheDocument();
  });

  it('should display "CONNECTING" badge when connecting', () => {
    renderWithI18n(<Header connectionStatus="connecting" />);
    expect(screen.getByText('CONNECTING')).toBeInTheDocument();
  });

  it('should display "OFFLINE" badge when disconnected', () => {
    renderWithI18n(<Header connectionStatus="disconnected" />);
    expect(screen.getByText('OFFLINE')).toBeInTheDocument();
  });

  it('should display the event title', () => {
    renderWithI18n(<Header connectionStatus="connected" />);
    expect(screen.getByText('Last Retweeter Wins')).toBeInTheDocument();
  });
});

describe('Footer', () => {
  it('should display "Retweet & Win" button', () => {
    renderWithI18n(
      <Footer gamePhase="running" connectionStatus="connected" onResetGame={() => {}} tweetUrl="https://x.com/T7PMCOM/status/123" />
    );
    expect(screen.getByText('🔄 Retweet & Win')).toBeInTheDocument();
  });

  it('should show "Restart Game" button when game is ended', () => {
    renderWithI18n(
      <Footer gamePhase="ended" connectionStatus="connected" onResetGame={() => {}} tweetUrl="https://x.com/T7PMCOM/status/123" />
    );
    expect(screen.getByText('🔄 Restart Game')).toBeInTheDocument();
  });

  it('should not show "Restart Game" button when game is running', () => {
    renderWithI18n(
      <Footer gamePhase="running" connectionStatus="connected" onResetGame={() => {}} tweetUrl="https://x.com/T7PMCOM/status/123" />
    );
    expect(screen.queryByText('🔄 Restart Game')).not.toBeInTheDocument();
  });
});
