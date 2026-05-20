"""
FastAPI backend for T7PM Last Retweeter Wins event.
Provides API endpoints for fetching real tweet data via SocialData.tools API.
"""

import os
import sys
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Load .env from backend directory
load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), '.env'))

from socialdata_client import socialdata_client, DEFAULT_TWEET_ID

# Track whether the backend is initialized with API key
backend_configured: bool = socialdata_client.is_configured


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler."""
    if backend_configured:
        print('[T7PM Backend] SocialData API key configured.')
        print(f'[T7PM Backend] Monitoring tweet: {DEFAULT_TWEET_ID}')
        print('[T7PM Backend] Ready to serve real Twitter data.')
    else:
        print('[T7PM Backend] ⚠️  No SOCIALDATA_API_KEY configured.')
        print('[T7PM Backend] Get a free API key at https://socialdata.tools (no credit card required)')
        print('[T7PM Backend] Set SOCIALDATA_API_KEY in .env and restart.')

    yield

    print('[T7PM Backend] Shutting down.')


app = FastAPI(
    title='T7PM Last Retweeter Wins API',
    version='2.0.0',
    lifespan=lifespan,
)

# CORS - allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:3000',
        'http://127.0.0.1:3000',
    ],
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


if __name__ == '__main__':
    import uvicorn
    uvicorn.run('main:app', host='0.0.0.0', port=8000, reload=True)
