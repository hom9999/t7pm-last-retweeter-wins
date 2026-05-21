"""
FastAPI backend for T7PM Last Retweeter Wins event.
Provides API endpoints for fetching real tweet data via SocialData.tools API.
"""

import os
import sys
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Load .env from backend directory
load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), '.env'))

from socialdata_client import socialdata_client, DEFAULT_TWEET_ID
from game_state import game_state, INITIAL_COUNTDOWN_SECONDS

# Track whether the backend is initialized with API key
backend_configured: bool = socialdata_client.is_configured


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler."""
    if backend_configured:
        print('[T7PM Backend] SocialData API key configured.')
        print(f'[T7PM Backend] Monitoring tweet: {DEFAULT_TWEET_ID}')

        # Load persisted game state
        game_state.load()

        # If no saved state or deadline expired, initialize from tweet data
        if game_state.deadline == 0.0:
            try:
                tweet = socialdata_client.get_tweet_data(DEFAULT_TWEET_ID)
                game_state.initialize_from_tweet(
                    tweet.get('created_at', ''),
                    tweet.get('retweet_count', 0),
                )
                print('[T7PM Backend] Game state initialized from tweet data.')
            except Exception as e:
                print(f'[T7PM Backend] Warning: could not init game state from tweet: {e}')
                # Fallback: set deadline 30 min from now
                import time
                game_state.deadline = time.time() + 30 * 60
                game_state.phase = 'running'
                game_state.save()
        else:
            game_state._recalc_phase()
            print(f'[T7PM Backend] Game state restored: phase={game_state.phase}')

        print('[T7PM Backend] Ready to serve real Twitter data.')
    else:
        print('[T7PM Backend] ⚠️  No SOCIALDATA_API_KEY configured.')
        print('[T7PM Backend] Get a free API key at https://socialdata.tools (no credit card required)')
        print('[T7PM Backend] Set SOCIALDATA_API_KEY in .env and restart.')

    yield

    print('[T7PM Backend] Shutting down.')


app = FastAPI(
    title='T7PM Last Retweeter Wins API',
    version='3.0.0',
    lifespan=lifespan,
)

# CORS - allow frontend dev server + production domains
ALLOWED_ORIGINS = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'https://www.t7pm.com',
    'https://t7pm.com',
]

# In production, allow the RENDER_EXTERNAL_URL if set
render_url = os.environ.get('RENDER_EXTERNAL_URL')
if render_url:
    ALLOWED_ORIGINS.append(render_url)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)


@app.get('/api/health')
async def health_check():
    """Health check endpoint."""
    return {
        'status': 'ok',
        'api_configured': backend_configured,
        'tweet_id': DEFAULT_TWEET_ID,
        'python_version': f'{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}',
    }


@app.get('/api/tweet')
async def get_tweet(tweet_id: str = DEFAULT_TWEET_ID):
    """
    Get tweet details including retweet count, view count, etc.
    Requires SOCIALDATA_API_KEY to be configured.
    """
    if not backend_configured:
        raise HTTPException(
            status_code=503,
            detail='SocialData API key not configured. Set SOCIALDATA_API_KEY in .env.',
        )

    try:
        data = socialdata_client.get_tweet_data(tweet_id)
        return {'success': True, 'data': data}
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'Unexpected error: {e}')


@app.get('/api/retweeters')
async def get_retweeters(
    tweet_id: str = DEFAULT_TWEET_ID,
):
    """
    Get list of retweeters for a tweet (most recent first).
    Requires SOCIALDATA_API_KEY to be configured.
    """
    if not backend_configured:
        raise HTTPException(
            status_code=503,
            detail='SocialData API key not configured. Set SOCIALDATA_API_KEY in .env.',
        )

    try:
        retweeters = socialdata_client.get_retweeters(tweet_id)
        return {'success': True, 'data': retweeters, 'count': len(retweeters)}
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'Unexpected error: {e}')


@app.post('/api/reset')
async def reset_game(tweet_id: str = DEFAULT_TWEET_ID):
    """
    Reset the game to start a new round.
    Sets deadline = now + 30 min, keeps current RT count as baseline
    so only new RTs extend the timer.
    """
    if not backend_configured:
        raise HTTPException(
            status_code=503,
            detail='SocialData API key not configured.',
        )

    try:
        # Get current RT count as the new baseline
        tweet_data = socialdata_client.get_tweet_data(tweet_id)
        current_rt_count = tweet_data.get('retweet_count', 0)

        # Reset game state
        now = time.time()
        game_state.deadline = now + INITIAL_COUNTDOWN_SECONDS
        game_state.last_rt_count = current_rt_count
        game_state.phase = 'running'
        game_state.grace_start = 0.0
        game_state.reset_retweeter_tracking()
        game_state.save()

        return {
            'success': True,
            'message': 'New round started!',
            'game': game_state.get_state(),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'Unexpected error: {e}')


@app.get('/api/game-state')
async def get_game_state(tweet_id: str = DEFAULT_TWEET_ID):
    """
    Get the current game state including deadline-based countdown.
    This is the primary endpoint for the frontend.
    Checks for new retweets and extends deadline automatically.
    """
    if not backend_configured:
        raise HTTPException(
            status_code=503,
            detail='SocialData API key not configured.',
        )

    try:
        # Fetch latest tweet data to detect new RTs
        tweet_data = socialdata_client.get_tweet_data(tweet_id)
        current_rt_count = tweet_data.get('retweet_count', 0)

        # Extend deadline if new RTs detected
        game_state.on_new_retweets(current_rt_count)

        # Get retweeters
        retweeters = socialdata_client.get_retweeters(tweet_id)

        # Record first-seen timestamps for new retweeters
        game_state.record_retweeters(retweeters)

        # Inject first_seen_at into each retweeter
        for rt in retweeters:
            rt_id = str(rt.get('id', ''))
            rt['first_seen_at'] = game_state.retweeter_timestamps.get(rt_id, time.time())

        # Compose full response
        state = game_state.get_state()

        return {
            'success': True,
            'game': state,
            'tweet': tweet_data,
            'retweeters': retweeters,
        }
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'Unexpected error: {e}')


if __name__ == '__main__':
    import uvicorn
    uvicorn.run('main:app', host='0.0.0.0', port=8000, reload=True)
