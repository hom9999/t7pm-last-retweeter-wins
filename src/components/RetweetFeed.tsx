import { useState } from 'react';
import { Box, Typography, Avatar } from '@mui/material';
import { GameState, RetweetEvent } from '../types';
import CrownIcon from './CrownIcon';
import { useLanguage } from '../i18n/LanguageContext';

interface RetweetFeedProps {
  state: GameState;
  newRTEvent: RetweetEvent | null;
}

/**
 * Real-time scrolling feed of recent retweets.
 */
export default function RetweetFeed({ state, newRTEvent }: RetweetFeedProps) {
  const { t } = useLanguage();
  const { recentRetweets, lastRetweeter } = state;

  return (
    <Box
      className="glass-card"
      sx={{
        p: { xs: 2, md: 3 },
        display: 'flex',
        flexDirection: 'column',
        height: { xs: '400px', md: '520px' },
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography
          sx={{
            fontFamily: '"Orbitron", monospace',
            fontSize: { xs: '12px', md: '14px' },
            color: 'rgba(255,255,255,0.5)',
            letterSpacing: '2px',
            textTransform: 'uppercase',
          }}
        >
          🔄 {t('retweetFeed.title')}
        </Typography>
        <Box
          sx={{
            px: 1.5,
            py: 0.5,
            borderRadius: '12px',
            background: 'rgba(245,166,35,0.1)',
            border: '1px solid rgba(245,166,35,0.2)',
          }}
        >
          <Typography sx={{ fontSize: '11px', color: '#f5a623', fontWeight: 600 }}>
            {state.totalRetweets} {t('retweetFeed.rts')}
          </Typography>
        </Box>
      </Box>

      {/* Feed list */}
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          pr: 0.5,
        }}
      >
        {recentRetweets.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 6 }}>
            <Typography sx={{ fontSize: '40px', mb: 1 }}>🔄</Typography>
            <Typography sx={{ color: 'rgba(255,255,255,0.3)', fontSize: '14px' }}>
              {t('retweetFeed.waiting')}
            </Typography>
          </Box>
        ) : (
          recentRetweets.map((rt, index) => {
            const isLastRetweeter = lastRetweeter?.id === rt.id;
            const isNewEvent = newRTEvent?.id === rt.id;

            return (
              <RetweetItem
                key={rt.id}
                event={rt}
                isLastRetweeter={isLastRetweeter}
                isNewEvent={isNewEvent}
                index={index}
              />
            );
          })
        )}
      </Box>
    </Box>
  );
}

/** Individual retweet item in the feed */
function RetweetItem({
  event,
  isLastRetweeter,
  isNewEvent,
  index,
}: {
  event: RetweetEvent;
  isLastRetweeter: boolean;
  isNewEvent: boolean;
  index: number;
}) {
  const { t } = useLanguage();
  const timeAgo = getTimeAgo(event.timestamp, t);
  const [avatarError, setAvatarError] = useState(false);

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        p: 1.5,
        borderRadius: '10px',
        background: isLastRetweeter
          ? 'linear-gradient(135deg, rgba(245,166,35,0.12) 0%, rgba(255,107,53,0.08) 100%)'
          : 'rgba(255,255,255,0.02)',
        border: isLastRetweeter
          ? '1px solid rgba(245,166,35,0.3)'
          : '1px solid transparent',
        animation: index === 0 ? 'slideIn 0.4s ease-out' : 'none',
        transition: 'all 0.3s ease',
        ...(isNewEvent && { animation: 'flash 0.5s ease-out' }),
      }}
    >
      {/* Avatar */}
      <Box sx={{ position: 'relative' }}>
        <Avatar
          src={avatarError ? undefined : event.avatarUrl}
          alt={event.displayName}
          onError={() => setAvatarError(true)}
          sx={{
            width: 36,
            height: 36,
            border: isLastRetweeter ? '2px solid #f5a623' : '1px solid rgba(255,255,255,0.1)',
          }}
        />
        {isLastRetweeter && (
          <Box
            sx={{
              position: 'absolute',
              top: -8,
              right: -8,
              animation: 'crownBounce 1.5s ease-in-out infinite',
            }}
          >
            <CrownIcon size={16} />
          </Box>
        )}
      </Box>

      {/* User info */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Typography
            sx={{
              fontSize: '13px',
              fontWeight: 600,
              color: isLastRetweeter ? '#f5a623' : '#fff',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {event.displayName}
          </Typography>
          {isLastRetweeter && (
            <Typography
              sx={{
                fontSize: '9px',
                px: 0.75,
                py: 0.25,
                borderRadius: '4px',
                background: 'rgba(245,166,35,0.2)',
                color: '#f5a623',
                fontWeight: 700,
                letterSpacing: '0.5px',
                flexShrink: 0,
              }}
            >
              {t('retweetFeed.last')}
            </Typography>
          )}
        </Box>
        <Typography
          sx={{
            fontSize: '11px',
            color: 'rgba(255,255,255,0.3)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          @{event.username}
        </Typography>
      </Box>

      {/* Time */}
      <Typography
        sx={{
          fontSize: '10px',
          color: 'rgba(255,255,255,0.2)',
          flexShrink: 0,
          fontFamily: '"JetBrains Mono", monospace',
        }}
      >
        {timeAgo}
      </Typography>
    </Box>
  );
}

/** Get human-readable time ago string */
function getTimeAgo(timestamp: number, t: (key: string) => string): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 5) return t('retweetFeed.now');
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h`;
}
