/**
 * Unit tests for the prize pool calculation and game state logic.
 *
 * PRD Rules:
 * - Initial prize pool: 100 USDT
 * - Every 100 RT adds 50 USDT
 * - Cap at 2000 USDT
 * - Initial countdown: 30 minutes (1800s)
 * - Each RT adds 5 minutes (300s)
 * - Game ends when countdown = 0 AND 5 min without new RT
 * - Last retweeter wins
 *
 * This file tests all core game mechanics as pure functions,
 * independent of React hooks and timer infrastructure.
 */

import { describe, it, expect } from 'vitest';

// ─── Prize Pool Calculation ───

const INITIAL_PRIZE = 100;
const PRIZE_CAP = 2000;
const PRIZE_INCREMENT_RTS = 100;
const PRIZE_INCREMENT_AMOUNT = 50;

function calculatePrizePool(totalRTs: number): number {
  const increments = Math.floor(totalRTs / PRIZE_INCREMENT_RTS);
  const pool = INITIAL_PRIZE + increments * PRIZE_INCREMENT_AMOUNT;
  return Math.min(pool, PRIZE_CAP);
}

// ─── Countdown Logic ───

const INITIAL_COUNTDOWN_SECONDS = 30 * 60; // 1800s = 30 min
const ADD_TIME_PER_RT = 5 * 60; // 300s = 5 min
const COUNTDOWN_CAP = 60 * 60; // 3600s = 1 hour
const GAME_END_GRACE_SECONDS = 5 * 60; // 300s = 5 min

function addRTToCountdown(currentCountdown: number): number {
  return Math.min(currentCountdown + ADD_TIME_PER_RT, COUNTDOWN_CAP);
}

function tickCountdown(currentCountdown: number): number {
  return Math.max(0, currentCountdown - 1);
}

function shouldGameEnd(countdown: number, timeSinceLastRT: number): boolean {
  return countdown === 0 && timeSinceLastRT >= GAME_END_GRACE_SECONDS;
}

// ─── Prize Pool Tests ───

describe('calculatePrizePool', () => {
  it('should return 100 USDT for 0 RTs', () => {
    expect(calculatePrizePool(0)).toBe(100);
  });

  it('should return 100 USDT for 1 RT', () => {
    expect(calculatePrizePool(1)).toBe(100);
  });

  it('should return 100 USDT for 99 RTs (just before first milestone)', () => {
    expect(calculatePrizePool(99)).toBe(100);
  });

  it('should return 150 USDT for 100 RTs (first milestone)', () => {
    expect(calculatePrizePool(100)).toBe(150);
  });

  it('should return 150 USDT for 199 RTs', () => {
    expect(calculatePrizePool(199)).toBe(150);
  });

  it('should return 200 USDT for 200 RTs', () => {
    expect(calculatePrizePool(200)).toBe(200);
  });

  it('should return 600 USDT for 1,000 RTs', () => {
    expect(calculatePrizePool(1000)).toBe(600);
  });

  it('should return 1,600 USDT for 3,000 RTs', () => {
    expect(calculatePrizePool(3000)).toBe(1600);
  });

  it('should cap at 2,000 USDT for 3,800 RTs (exactly at cap)', () => {
    // 3800/100 = 38 increments → 100 + 38*50 = 2000
    expect(calculatePrizePool(3800)).toBe(2000);
  });

  it('should cap at 2,000 USDT for 10,000 RTs (well past cap)', () => {
    expect(calculatePrizePool(10000)).toBe(2000);
  });

  it('should cap at 2,000 USDT for 3,900 RTs (just past cap)', () => {
    // 3900/100 = 39 increments → 100 + 39*50 = 2050, capped at 2000
    expect(calculatePrizePool(3900)).toBe(2000);
  });

  it('should correctly calculate prize for every 100-RT milestone up to cap', () => {
    for (let i = 0; i <= 38; i++) {
      const rts = i * 100;
      const expected = Math.min(100 + i * 50, 2000);
      expect(calculatePrizePool(rts)).toBe(expected);
    }
  });
});

// ─── Game Constants Tests ───

describe('Game Constants', () => {
  it('initial countdown should be 30 minutes (1800 seconds)', () => {
    expect(INITIAL_COUNTDOWN_SECONDS).toBe(1800);
  });

  it('add time per RT should be 5 minutes (300 seconds)', () => {
    expect(ADD_TIME_PER_RT).toBe(300);
  });

  it('game end grace period should be 5 minutes (300 seconds)', () => {
    expect(GAME_END_GRACE_SECONDS).toBe(300);
  });

  it('prize cap should be 2000 USDT', () => {
    expect(PRIZE_CAP).toBe(2000);
  });

  it('initial prize should be 100 USDT', () => {
    expect(INITIAL_PRIZE).toBe(100);
  });

  it('prize increment should be 50 USDT per 100 RTs', () => {
    expect(PRIZE_INCREMENT_RTS).toBe(100);
    expect(PRIZE_INCREMENT_AMOUNT).toBe(50);
  });

  it('countdown cap should be 1 hour (3600 seconds)', () => {
    expect(COUNTDOWN_CAP).toBe(3600);
  });
});

// ─── Countdown Logic Tests ───

describe('Countdown Logic', () => {
  it('new RT adds exactly 5 minutes to countdown', () => {
    const currentCountdown = 600; // 10 min
    const newCountdown = addRTToCountdown(currentCountdown);
    expect(newCountdown).toBe(900); // 15 min
  });

  it('new RT adds 5 min from initial 30 min', () => {
    const newCountdown = addRTToCountdown(INITIAL_COUNTDOWN_SECONDS);
    expect(newCountdown).toBe(2100); // 35 min
  });

  it('countdown should be capped at 1 hour (3600s)', () => {
    const currentCountdown = 3500;
    const newCountdown = addRTToCountdown(currentCountdown);
    expect(newCountdown).toBe(3600);
  });

  it('countdown should be capped when many RTs come in', () => {
    let countdown = INITIAL_COUNTDOWN_SECONDS;
    for (let i = 0; i < 20; i++) {
      countdown = addRTToCountdown(countdown);
    }
    expect(countdown).toBe(3600);
  });

  it('countdown does not go below 0 on tick', () => {
    expect(tickCountdown(1)).toBe(0);
    expect(tickCountdown(0)).toBe(0);
  });

  it('countdown decrements by 1 on tick', () => {
    expect(tickCountdown(1800)).toBe(1799);
    expect(tickCountdown(100)).toBe(99);
    expect(tickCountdown(1)).toBe(0);
  });

  it('simulated full countdown depletion from 30 min', () => {
    let countdown = INITIAL_COUNTDOWN_SECONDS;
    for (let i = 0; i < 1800; i++) {
      countdown = tickCountdown(countdown);
    }
    expect(countdown).toBe(0);
  });
});

// ─── Game End Condition Tests ───

describe('Game End Condition', () => {
  it('game should NOT end when countdown > 0', () => {
    expect(shouldGameEnd(1, 400)).toBe(false);
    expect(shouldGameEnd(100, 400)).toBe(false);
    expect(shouldGameEnd(1800, 0)).toBe(false);
  });

  it('game should NOT end when countdown = 0 but grace period not passed', () => {
    expect(shouldGameEnd(0, 0)).toBe(false);
    expect(shouldGameEnd(0, 100)).toBe(false);
    expect(shouldGameEnd(0, 299)).toBe(false);
  });

  it('game should end when countdown = 0 AND grace period exactly passed', () => {
    expect(shouldGameEnd(0, 300)).toBe(true);
  });

  it('game should end when countdown = 0 AND well past grace period', () => {
    expect(shouldGameEnd(0, 600)).toBe(true);
    expect(shouldGameEnd(0, 3600)).toBe(true);
  });

  it('game should NOT end if an RT resets the countdown from 0', () => {
    // Simulating: countdown is 0, but a new RT arrives
    // After RT: countdown = 0 + 300 = 300, timeSinceLastRT resets to 0
    const countdownAfterRT = addRTToCountdown(0);
    expect(countdownAfterRT).toBe(300);
    expect(shouldGameEnd(countdownAfterRT, 0)).toBe(false);
  });
});

// ─── Full Game Simulation Tests ───

describe('Full Game Simulation (pure logic)', () => {
  it('simulates a game with RTs extending the countdown', () => {
    let countdown = INITIAL_COUNTDOWN_SECONDS; // 1800
    let totalRTs = 0;
    let timeSinceLastRT = 0;

    // Simulate 10 minutes of countdown (600 ticks)
    for (let t = 0; t < 600; t++) {
      countdown = tickCountdown(countdown);
      timeSinceLastRT++;

      // Simulate an RT at minute 5 (t=300)
      if (t === 300) {
        countdown = addRTToCountdown(countdown);
        totalRTs++;
        timeSinceLastRT = 0;
      }
    }

    // After 10 min: started at 1800, -600 ticks + 300 (RT at min 5) = 1500
    expect(countdown).toBe(1500);
    expect(totalRTs).toBe(1);
    expect(shouldGameEnd(countdown, timeSinceLastRT)).toBe(false);
  });

  it('simulates a game that ends when countdown hits 0 and grace period passes', () => {
    let countdown = INITIAL_COUNTDOWN_SECONDS; // 1800
    let totalRTs = 0;
    let timeSinceLastRT = 0;
    let phase: 'running' | 'ended' = 'running';

    // Add one RT at the start
    countdown = addRTToCountdown(countdown); // 2100
    totalRTs++;
    timeSinceLastRT = 0;

    // Deplete the countdown
    for (let t = 0; t < 2100; t++) {
      countdown = tickCountdown(countdown);
      timeSinceLastRT++;
    }

    expect(countdown).toBe(0);
    expect(phase).toBe('running'); // Grace period hasn't passed yet

    // Continue ticking through the grace period
    for (let t = 0; t < 300; t++) {
      countdown = tickCountdown(countdown);
      timeSinceLastRT++;
    }

    // Check game end condition
    if (shouldGameEnd(countdown, timeSinceLastRT)) {
      phase = 'ended';
    }

    expect(phase).toBe('ended');
    expect(totalRTs).toBe(1);
  });

  it('simulates grace period rescue - RT arrives just before game ends', () => {
    let countdown = INITIAL_COUNTDOWN_SECONDS; // 1800
    let totalRTs = 0;
    let timeSinceLastRT = 0;

    // Add one RT at the start
    countdown = addRTToCountdown(countdown); // 2100
    totalRTs++;
    timeSinceLastRT = 0;

    // Deplete the countdown down to 5 seconds remaining
    for (let t = 0; t < 2095; t++) {
      countdown = tickCountdown(countdown);
      timeSinceLastRT++;
    }

    expect(countdown).toBe(5);
    // timeSinceLastRT = 2095, but the game shouldn't end while countdown > 0
    expect(shouldGameEnd(countdown, timeSinceLastRT)).toBe(false);

    // A new RT arrives with 5 seconds remaining - this rescues the game!
    countdown = addRTToCountdown(countdown); // 5 + 300 = 305
    totalRTs++;
    timeSinceLastRT = 0;

    expect(countdown).toBe(305);
    expect(shouldGameEnd(countdown, timeSinceLastRT)).toBe(false);
    expect(totalRTs).toBe(2);
  });

  it('simulates game end: countdown hits 0 and no RT within grace period', () => {
    let countdown = 300; // Simulating a short countdown
    let timeSinceLastRT = 0;

    // Let countdown run to 0 without any RTs
    for (let t = 0; t < 300; t++) {
      countdown = tickCountdown(countdown);
      timeSinceLastRT++;
    }

    expect(countdown).toBe(0);
    // timeSinceLastRT = 300 → exactly at grace period boundary
    expect(shouldGameEnd(countdown, timeSinceLastRT)).toBe(true);
  });

  it('simulates multiple RTs building up the countdown with cap', () => {
    let countdown = INITIAL_COUNTDOWN_SECONDS; // 1800

    // Add 10 RTs in quick succession
    for (let i = 0; i < 10; i++) {
      countdown = addRTToCountdown(countdown);
    }

    // 1800 + 10 * 300 = 4800, but capped at 3600
    expect(countdown).toBe(3600);
  });

  it('simulates prize pool growth through a full game', () => {
    // Start with 0 RTs, gradually add RTs and check prize
    let totalRTs = 0;
    expect(calculatePrizePool(totalRTs)).toBe(100);

    totalRTs = 50;
    expect(calculatePrizePool(totalRTs)).toBe(100);

    totalRTs = 100;
    expect(calculatePrizePool(totalRTs)).toBe(150);

    totalRTs = 500;
    expect(calculatePrizePool(totalRTs)).toBe(350);

    totalRTs = 1000;
    expect(calculatePrizePool(totalRTs)).toBe(600);

    totalRTs = 3000;
    expect(calculatePrizePool(totalRTs)).toBe(1600);

    totalRTs = 3800;
    expect(calculatePrizePool(totalRTs)).toBe(2000); // Cap reached

    totalRTs = 5000;
    expect(calculatePrizePool(totalRTs)).toBe(2000); // Still capped
  });
});

// ─── Prize Tiers Verification (as displayed in RulesSection) ───

describe('Prize Tiers (as displayed in RulesSection)', () => {
  it('0 RT → 100 USDT', () => {
    expect(calculatePrizePool(0)).toBe(100);
  });

  it('100 RT → 150 USDT', () => {
    expect(calculatePrizePool(100)).toBe(150);
  });

  it('1,000 RT → 600 USDT', () => {
    expect(calculatePrizePool(1000)).toBe(600);
  });

  it('3,000 RT → 1,600 USDT', () => {
    expect(calculatePrizePool(3000)).toBe(1600);
  });

  it('CAP: 2,000 USDT is reached at 3,800 RTs', () => {
    expect(calculatePrizePool(3800)).toBe(2000);
  });
});

// ─── Edge Cases ───

describe('Edge Cases', () => {
  it('countdown can go from 0 back to a positive value with an RT', () => {
    let countdown = 0;
    countdown = addRTToCountdown(countdown);
    expect(countdown).toBe(300);
  });

  it('multiple rapid RTs near the cap should still respect cap', () => {
    let countdown = 3599;
    countdown = addRTToCountdown(countdown); // 3599 + 300 = 3899 → 3600
    expect(countdown).toBe(3600);
  });

  it('game end check at exactly 5 minutes grace period boundary', () => {
    expect(shouldGameEnd(0, 299)).toBe(false);
    expect(shouldGameEnd(0, 300)).toBe(true);
    expect(shouldGameEnd(0, 301)).toBe(true);
  });

  it('prize pool boundary at exactly 100 RTs', () => {
    expect(calculatePrizePool(99)).toBe(100);
    expect(calculatePrizePool(100)).toBe(150);
    expect(calculatePrizePool(101)).toBe(150);
  });
});
