"""
SocialData API client for fetching tweet data and retweeters.
Uses the SocialData.tools API (https://socialdata.tools) — a low-cost,
no-proxy Twitter data API. Compatible with Python 3.9+.

Pricing: $0.0002/request (practically free for low-volume event pages).
Sign up at https://socialdata.tools (no credit card required) to get an API key.
"""

import os
from typing import Optional

import requests

# Default tweet ID from env
DEFAULT_TWEET_ID = os.environ.get('TWEET_ID', '2056621413172441367')

# SocialData API base URL
API_BASE = 'https://api.socialdata.tools'


class SocialDataClient:
    """Synchronous client for SocialData.tools Twitter API."""

    def __init__(self) -> None:
        self._api_key: str = os.environ.get('SOCIALDATA_API_KEY', '')
        self._session: Optional[requests.Session] = None

    @property
    def is_configured(self) -> bool:
        """Check if API key is configured."""
        return bool(self._api_key)

    def _get_session(self) -> requests.Session:
        """Get or create a requests session with auth headers."""
        if self._session is None:
            self._session = requests.Session()
            self._session.headers.update({
                'Authorization': f'Bearer {self._api_key}',
                'Accept': 'application/json',
            })
            self._session.timeout = 15
        return self._session

    def get_tweet_data(self, tweet_id: str = DEFAULT_TWEET_ID) -> dict:
        """
        Fetch tweet details by ID.

        Returns a dict with: id, text, retweet_count, view_count,
        favorite_count, quote_count, reply_count, user_name, user_screen_name,
        created_at
        """
        session = self._get_session()
        url = f'{API_BASE}/twitter/tweets/{tweet_id}'

        resp = session.get(url)

        if resp.status_code == 402:
            raise RuntimeError('SocialData API: Insufficient balance. Top up at https://socialdata.tools')
        if resp.status_code == 404:
            raise RuntimeError(f'Tweet {tweet_id} not found')
        if resp.status_code != 200:
            raise RuntimeError(f'SocialData API error: {resp.status_code} — {resp.text[:200]}')

        data = resp.json()
        user = data.get('user', {})

        return {
            'id': data.get('id_str', str(data.get('id', tweet_id))),
            'text': data.get('full_text') or data.get('text', ''),
            'retweet_count': data.get('retweet_count', 0),
            'view_count': data.get('views_count', 0) or 0,
            'favorite_count': data.get('favorite_count', 0),
            'quote_count': data.get('quote_count', 0),
            'reply_count': data.get('reply_count', 0),
            'bookmark_count': data.get('bookmark_count', 0),
            'user_name': user.get('name', ''),
            'user_screen_name': user.get('screen_name', ''),
            'user_profile_image': user.get('profile_image_url_https', ''),
            'user_verified': user.get('verified', False),
            'user_followers_count': user.get('followers_count', 0),
            'created_at': data.get('tweet_created_at', ''),
        }

    def get_retweeters(self, tweet_id: str = DEFAULT_TWEET_ID) -> list:
        """
        Fetch list of retweeters for a tweet.

        Returns a list of dicts with: id, name, screen_name, profile_image_url
        Results are in reverse chronological order (most recent first).
        """
        session = self._get_session()
        url = f'{API_BASE}/twitter/tweets/{tweet_id}/retweeted_by'

        resp = session.get(url)

        if resp.status_code == 402:
            raise RuntimeError('SocialData API: Insufficient balance. Top up at https://socialdata.tools')
        if resp.status_code == 404:
            raise RuntimeError(f'Tweet {tweet_id} not found')
        if resp.status_code != 200:
            raise RuntimeError(f'SocialData API error: {resp.status_code} — {resp.text[:200]}')

        data = resp.json()
        users = data.get('users', [])

        retweeters = []
        for user in users:
            retweeters.append({
                'id': str(user.get('id_str', user.get('id', ''))),
                'name': user.get('name', ''),
                'screen_name': user.get('screen_name', ''),
                'profile_image_url': user.get('profile_image_url_https', ''),
                'verified': user.get('verified', False),
                'followers_count': user.get('followers_count', 0),
            })

        return retweeters

    def reset(self) -> None:
        """Reset session, forcing new connection on next call."""
        if self._session is not None:
            self._session.close()
            self._session = None


# Singleton instance
socialdata_client = SocialDataClient()
