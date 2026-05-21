"""
Game state tracker for T7PM Last Retweeter Wins.
Persists the deadline and game phase to a JSON file so that
countdowns survive backend restarts and page refreshes.
"""

import json
import os
import time
from typing import Optional

STATE_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'game_state.json')

# Game constants (must match frontend)
INITIAL_COUNTDOWN_SECONDS = 30 * 60  # 30 minutes
ADD_TIME_PER_RT = 5 * 60            # 5 minutes
MAX_REMAINING_SECONDS = 60 * 60     # 1 hour cap
GAME_END_GRACE_SECONDS = 5 * 60     # 5 min grace after countdown hits 0
INITIAL_PRIZE = 100
PRIZE_CAP = 2000
PRIZE_INCREMENT_RTS = 100
PRIZE_INCREMENT_AMOUNT = 50


def _calculate_prize_pool(total_rts: int) -> int:
    increments = total_rts // PRIZE_INCREMENT_RTS
    pool = INITIAL_PRIZE + increments * PRIZE_INCREMENT_AMOUNT
    return min(pool, PRIZE_CAP)


class GameStateTracker:
    """
    Tracks the game deadline in real time.

    The deadline is an absolute Unix timestamp (seconds).
    countdown = max(0, deadline - now)

    Rules:
    - Initial deadline = tweet_created_at + 30 min
    - Each new RT extends deadline: remaining = min(current_remaining + 5 min, 60 min)
    - When countdown reaches 0, 5-min grace period starts
    - If a new RT comes during grace, deadline = now + min(5 min, 60 min)
    - If grace expires with no new RT, game ends
    """

    def __init__(self) -> None:
        self.deadline: float = 0.0       # Unix timestamp (seconds)
        self.last_rt_count: int = 0
        self.phase: str = 'running'      # 'running' | 'grace' | 'ended'
        self.grace_start: float = 0.0    # When countdown hit 0 (grace period start)
        self.retweeter_timestamps: dict = {}  # {user_id: first_seen_unix_seconds}
        self._loaded = False

    def load(self) -> None:
        """Load state from JSON file, or leave defaults for first-run init."""
        if os.path.exists(STATE_FILE):
            try:
                with open(STATE_FILE, 'r') as f:
                    data = json.load(f)
                self.deadline = data.get('deadline', 0.0)
                self.last_rt_count = data.get('last_rt_count', 0)
                self.phase = data.get('phase', 'running')
                self.grace_start = data.get('grace_start', 0.0)
                self.retweeter_timestamps = data.get('retweeter_timestamps', {})
                self._loaded = True
                print(f'[GameState] Loaded from file: deadline={self.deadline}, '
                      f'rt_count={self.last_rt_count}, phase={self.phase}')
            except (json.JSONDecodeError, KeyError) as e:
                print(f'[GameState] Failed to load state file: {e}')

    def save(self) -> None:
        """Persist current state to JSON file."""
        data = {
            'deadline': self.deadline,
            'last_rt_count': self.last_rt_count,
            'phase': self.phase,
            'grace_start': self.grace_start,
            'retweeter_timestamps': self.retweeter_timestamps,
            'updated_at': time.time(),
        }
        with open(STATE_FILE, 'w') as f:
            json.dump(data, f, indent=2)

    def initialize_from_tweet(self, tweet_created_at: str, retweet_count: int) -> None:
        """
        Initialize deadline from tweet data.

        If we have a saved state with a future deadline, keep it.
        Otherwise, set the deadline based on the current retweet count:
          - The game "starts" when the backend first begins monitoring
          - Existing RTs are treated as having already contributed time
          - deadline = now + min(30 min + retweet_count * 5 min, 60 min)
          - This ensures the game is always active when first initialized
        """
        if self._loaded and self.deadline > time.time():
            # Saved deadline is still in the future, trust it
            print(f'[GameState] Using saved deadline (future): {self.deadline}')
            self._recalc_phase()
            return

        now = time.time()

        # Calculate initial remaining time based on existing RTs
        # Each RT adds 5 min, capped at 60 min remaining
        remaining = INITIAL_COUNTDOWN_SECONDS  # 30 min base
        for _ in range(retweet_count):
            remaining = min(remaining + ADD_TIME_PER_RT, MAX_REMAINING_SECONDS)

        self.deadline = now + remaining
        self.phase = 'running'
        self.last_rt_count = retweet_count
        self.save()
        print(f'[GameState] Initialized from tweet: deadline={self.deadline}, '
              f'remaining={remaining:.0f}s, rt_count={retweet_count}, phase={self.phase}')

    def on_new_retweets(self, new_rt_count: int) -> bool:
        """
        Called when retweet_count has increased.
        Extends the deadline by 5 min per new RT.
        Returns True if the deadline was extended.
        """
        if new_rt_count <= self.last_rt_count:
            return False

        num_new = new_rt_count - self.last_rt_count
        now = time.time()

        # If game was in grace or ended, a new RT revives it
        if self.phase in ('grace', 'ended'):
            self.phase = 'running'

        for _ in range(num_new):
            current_remaining = max(0, self.deadline - now)
            new_remaining = min(current_remaining + ADD_TIME_PER_RT, MAX_REMAINING_SECONDS)
            self.deadline = now + new_remaining

        self.last_rt_count = new_rt_count

        self._recalc_phase()
        self.save()
        print(f'[GameState] Extended deadline by {num_new} RT(s): '
              f'new_deadline={self.deadline}, phase={self.phase}')
        return True

    def _recalc_phase(self) -> None:
        """Recalculate phase based on current deadline."""
        now = time.time()
        remaining = max(0, self.deadline - now)

        if remaining > 0:
            self.phase = 'running'
            self.grace_start = 0.0
        elif self.phase == 'running' and remaining == 0:
            # Countdown hit 0, enter grace period
            self.phase = 'grace'
            self.grace_start = now
            self.save()

        if self.phase == 'grace':
            # Grace period: 5 min after countdown hit 0
            grace_end = self.grace_start + GAME_END_GRACE_SECONDS
            if now >= grace_end:
                self.phase = 'ended'
                self.save()

    def record_retweeters(self, retweeters: list) -> None:
        """
        Record first-seen timestamps for retweeters.
        Only sets the timestamp for retweeters we haven't seen before.
        """
        now = time.time()
        changed = False
        for rt in retweeters:
            rt_id = str(rt.get('id', ''))
            if rt_id and rt_id not in self.retweeter_timestamps:
                self.retweeter_timestamps[rt_id] = now
                changed = True
        if changed:
            self.save()

    def reset_retweeter_tracking(self) -> None:
        """Clear retweeter timestamps (used when resetting the game)."""
        self.retweeter_timestamps = {}
        self.save()

    def get_state(self) -> dict:
        """Return current game state as a dict for the API response."""
        now = time.time()
        self._recalc_phase()

        remaining = max(0, self.deadline - now)
        countdown_seconds = int(remaining)

        # Grace period countdown
        grace_remaining = 0
        if self.phase == 'grace' and self.grace_start > 0:
            grace_end = self.grace_start + GAME_END_GRACE_SECONDS
            grace_remaining = max(0, int(grace_end - now))

        return {
            'phase': self.phase,
            'deadline': self.deadline,
            'grace_start': self.grace_start,
            'countdown_seconds': countdown_seconds,
            'grace_remaining': grace_remaining,
            'total_retweets': self.last_rt_count,
            'prize_pool': _calculate_prize_pool(self.last_rt_count),
            'prize_cap': PRIZE_CAP,
            'add_time_per_rt': ADD_TIME_PER_RT,
            'initial_countdown': INITIAL_COUNTDOWN_SECONDS,
            'initial_prize': INITIAL_PRIZE,
            'prize_increment_rts': PRIZE_INCREMENT_RTS,
            'prize_increment_amount': PRIZE_INCREMENT_AMOUNT,
        }

    @staticmethod
    def _parse_timestamp(ts: str) -> float:
        """Parse ISO 8601 timestamp to Unix seconds."""
        if not ts:
            return 0.0
        try:
            # Handle formats like "2026-05-19T06:22:09.000000Z"
            from datetime import datetime, timezone
            # Strip microseconds to 6 digits and parse
            clean = ts.replace('Z', '+00:00')
            dt = datetime.fromisoformat(clean)
            return dt.timestamp()
        except Exception:
            return 0.0


# Singleton
game_state = GameStateTracker()
