import { useState } from 'react';
import { Box, Typography, Button, Avatar } from '@mui/material';
import { GameState } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface EventTweetCardProps {
  state: GameState;
}

/**
 * Displays the actual tweet being monitored for this event.
 * Renders dynamically from backend tweet data.
 */
export default function EventTweetCard({ state }: EventTweetCardProps) {
  const { t } = useLanguage();
  const tweetUrl = state.tweetUrl || 'https://x.com/T7PMCOM';
  const [avatarError, setAvatarError] = useState(false);

  // Upgrade tweet author avatar resolution
  const tweetUserImage = state.tweetUserImage?.includes('_normal.')
    ? state.tweetUserImage.replace('_normal.', '_bigger.')
    : state.tweetUserImage;

  return (
    <Box
      className="glass-card"
      sx={{
        p: { xs: 2.5, md: 3 },
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Subtle X/Twitter branded top accent */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          background: 'linear-gradient(90deg, #1d9bf0, #8b5cf6, #f5a623)',
        }}
      />

      {/* Header row */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
        {/* X/Twitter icon */}
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: '8px',
            background: 'rgba(29,155,240,0.1)',
            border: '1px solid rgba(29,155,240,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" fill="#1d9bf0" />
          </svg>
        </Box>

        <Box sx={{ flex: 1 }}>
          <Typography
            sx={{
              fontFamily: '"Orbitron", monospace',
              fontSize: { xs: '11px', md: '12px' },
              color: 'rgba(255,255,255,0.5)',
              letterSpacing: '2px',
              textTransform: 'uppercase',
            }}
          >
            📌 {t('tweetCard.eventTweet')}
          </Typography>
        </Box>

        {/* LIVE badge */}
        <Box
          sx={{
            px: 1.5,
            py: 0.25,
            borderRadius: '10px',
            background: 'rgba(16,185,129,0.1)',
            border: '1px solid rgba(16,185,129,0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
          }}
        >
          <Box
            sx={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              backgroundColor: '#10b981',
              animation: 'pulse 2s ease-in-out infinite',
            }}
          />
          <Typography sx={{ fontSize: '10px', color: '#10b981', fontWeight: 600, letterSpacing: '1px' }}>
            {t('tweetCard.monitoring')}
          </Typography>
        </Box>
      </Box>

      {/* Tweet content */}
      <Box
        sx={{
          p: 2,
          borderRadius: '12px',
          background: 'rgba(29,155,240,0.03)',
          border: '1px solid rgba(29,155,240,0.08)',
          mb: 2,
        }}
      >
        {/* User info */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
          <Avatar
            src={avatarError ? undefined : tweetUserImage}
            onError={() => setAvatarError(true)}
            sx={{
              width: 40,
              height: 40,
              fontWeight: 900,
              fontSize: '14px',
              fontFamily: '"Orbitron", monospace',
            }}
          >
            T7
          </Avatar>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Typography sx={{ fontSize: '14px', fontWeight: 700, color: '#fff' }}>
                {state.tweetUserName || 'T7PM'}
              </Typography>
              {state.tweetUserVerified && (
                <svg width="16" height="16" viewBox="0 0 22 22" fill="none">
                  <circle cx="11" cy="11" r="11" fill="#1d9bf0" />
                  <path d="M9.5 14.25L6.25 11l1.06-1.06 2.19 2.19 4.69-4.69L15.25 8.5l-5.75 5.75z" fill="white" />
                </svg>
              )}
            </Box>
            <Typography sx={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
              @{state.tweetUserScreenName || 'T7PMCOM'}
            </Typography>
          </Box>
        </Box>

        {/* Tweet text */}
        <Typography
          sx={{
            fontSize: '14px',
            color: 'rgba(255,255,255,0.85)',
            lineHeight: 1.7,
            whiteSpace: 'pre-wrap',
            maxHeight: '120px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {state.tweetText || ''}
        </Typography>

        {/* Engagement stats */}
        <Box
          sx={{
            display: 'flex',
            gap: 3,
            mt: 2,
            pt: 1.5,
            borderTop: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          {[
            { label: t('tweetCard.reposts'), value: state.totalRetweets > 0 ? state.totalRetweets.toLocaleString() : '—' },
            { label: t('tweetCard.likes'), value: state.tweetFavoriteCount > 0 ? state.tweetFavoriteCount.toLocaleString() : '—' },
            { label: t('tweetCard.views'), value: state.tweetViewCount > 0 ? state.tweetViewCount.toLocaleString() : '—' },
          ].map((stat) => (
            <Box key={stat.label} sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5 }}>
              <Typography
                sx={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: 'rgba(255,255,255,0.6)',
                }}
              >
                {stat.value}
              </Typography>
              <Typography sx={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>
                {stat.label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* CTA Row */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          flexWrap: 'wrap',
        }}
      >
        <Typography sx={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)' }}>
          {t('tweetCard.retweetToEnter')}
        </Typography>
        <Button
          variant="contained"
          href={tweetUrl}
          target="_blank"
          rel="noopener noreferrer"
          sx={{
            px: 3,
            py: 1,
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #1d9bf0, #0d8bd9)',
            color: '#fff',
            fontWeight: 600,
            fontSize: '12px',
            letterSpacing: '0.5px',
            textTransform: 'none',
            boxShadow: '0 0 15px rgba(29,155,240,0.3)',
            '&:hover': {
              background: 'linear-gradient(135deg, #0d8bd9, #1d9bf0)',
              boxShadow: '0 0 25px rgba(29,155,240,0.5)',
            },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M4.5 3.88l4.432 4.14-1.364 1.46L5.5 7.55V16c0 1.1.896 2 2 2H13v2H7.5c-2.209 0-4-1.79-4-4V7.55L1.432 9.48.068 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.209 0 4 1.79 4 4v8.45l2.068-1.93 1.364 1.46-4.432 4.14-4.432-4.14 1.364-1.46 2.068 1.93V8c0-1.1-.896-2-2-2z" />
            </svg>
            {t('tweetCard.retweetOnX')}
          </Box>
        </Button>
      </Box>
    </Box>
  );
}
