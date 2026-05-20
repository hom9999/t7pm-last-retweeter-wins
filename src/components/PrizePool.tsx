import { Box, Typography, LinearProgress } from '@mui/material';
import { GameState } from '../types';
import { useEffect, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';

interface PrizePoolProps {
  state: GameState;
  newRTEvent: boolean;
}

/**
 * Prize pool display with progress ring and animations.
 */
export default function PrizePool({ state, newRTEvent }: PrizePoolProps) {
  const { t } = useLanguage();
  const [displayPrize, setDisplayPrize] = useState(state.prizePool);
  const [showCoinAnim, setShowCoinAnim] = useState(false);

  // Animate prize pool number changes
  useEffect(() => {
    if (displayPrize === state.prizePool) return;

    const diff = state.prizePool - displayPrize;
    const step = Math.max(1, Math.abs(Math.floor(diff / 20)));
    const timer = setInterval(() => {
      setDisplayPrize((prev) => {
        const next = prev + (diff > 0 ? step : -step);
        if ((diff > 0 && next >= state.prizePool) || (diff < 0 && next <= state.prizePool)) {
          return state.prizePool;
        }
        return next;
      });
    }, 30);

    return () => clearInterval(timer);
  }, [state.prizePool, displayPrize]);

  // Coin animation on prize change
  useEffect(() => {
    if (newRTEvent) {
      setShowCoinAnim(true);
      const timer = setTimeout(() => setShowCoinAnim(false), 1200);
      return () => clearTimeout(timer);
    }
  }, [newRTEvent, state.prizePool]);

  const progressPercent = (state.prizePool / state.prizeCap) * 100;
  const nextMilestone = Math.ceil((state.totalRetweets + 1) / state.prizeIncrementRTs) * state.prizeIncrementRTs;
  const rtsToNextMilestone = nextMilestone - state.totalRetweets;
  const milestoneProgress = ((state.totalRetweets % state.prizeIncrementRTs) / state.prizeIncrementRTs) * 100;

  // SVG ring dimensions
  const ringSize = 140;
  const strokeWidth = 8;
  const radius = (ringSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progressPercent / 100) * circumference;

  return (
    <Box
      className="glass-card"
      sx={{
        p: { xs: 3, md: 4 },
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Coin animation overlay */}
      {showCoinAnim && (
        <Box sx={{ position: 'absolute', top: '50%', left: '50%', zIndex: 10, pointerEvents: 'none' }}>
          {[...Array(5)].map((_, i) => (
            <Box
              key={i}
              sx={{
                position: 'absolute',
                fontSize: '20px',
                animation: 'coinFly 1s ease-out forwards',
                animationDelay: `${i * 0.1}s`,
                left: `${(Math.random() - 0.5) * 60}px`,
              }}
            >
              🪙
            </Box>
          ))}
        </Box>
      )}

      {/* Title */}
      <Typography
        sx={{
          fontFamily: '"Orbitron", monospace',
          fontSize: { xs: '12px', md: '14px' },
          color: 'rgba(255,255,255,0.5)',
          letterSpacing: '3px',
          textTransform: 'uppercase',
          mb: 3,
          textAlign: 'center',
        }}
      >
        💰 {t('prizePool.title')}
      </Typography>

      {/* Ring + Amount */}
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
        {/* SVG Progress Ring */}
        <Box sx={{ position: 'relative', width: ringSize, height: ringSize }}>
          <svg width={ringSize} height={ringSize}>
            {/* Background ring */}
            <circle
              cx={ringSize / 2}
              cy={ringSize / 2}
              r={radius}
              fill="none"
              stroke="rgba(245,166,35,0.1)"
              strokeWidth={strokeWidth}
            />
            {/* Progress ring */}
            <circle
              cx={ringSize / 2}
              cy={ringSize / 2}
              r={radius}
              fill="none"
              stroke="url(#prizeGradient)"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="progress-ring-circle"
            />
            <defs>
              <linearGradient id="prizeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f5a623" />
                <stop offset="50%" stopColor="#ff6b35" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
          </svg>
          {/* Center text */}
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography
              sx={{
                fontFamily: '"Orbitron", monospace',
                fontSize: { xs: '22px', md: '28px' },
                fontWeight: 900,
                background: 'linear-gradient(135deg, #f5a623, #ff6b35)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                lineHeight: 1,
              }}
            >
              {displayPrize.toLocaleString()}
            </Typography>
            <Typography
              sx={{
                fontFamily: '"Orbitron", monospace',
                fontSize: '11px',
                color: 'rgba(255,255,255,0.5)',
                mt: 0.5,
              }}
            >
              USDT
            </Typography>
          </Box>
        </Box>

        {/* Progress to cap */}
        <Box sx={{ width: '100%', mt: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography sx={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>
              {t('prizePool.progressToCap')}
            </Typography>
            <Typography sx={{ fontSize: '11px', color: '#f5a623', fontWeight: 600 }}>
              {progressPercent.toFixed(0)}%
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={progressPercent}
            sx={{
              height: 6,
              borderRadius: 3,
              backgroundColor: 'rgba(245,166,35,0.1)',
              '& .MuiLinearProgress-bar': {
                borderRadius: 3,
                background: 'linear-gradient(90deg, #f5a623, #ff6b35, #8b5cf6)',
              },
            }}
          />
        </Box>

        {/* RT milestone info */}
        <Box
          sx={{
            width: '100%',
            p: 2,
            borderRadius: '8px',
            background: 'rgba(245,166,35,0.05)',
            border: '1px solid rgba(245,166,35,0.1)',
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography sx={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>
              {t('prizePool.nextMilestone')}
            </Typography>
            <Typography sx={{ fontSize: '11px', color: '#f5a623', fontWeight: 600 }}>
              +50 USDT
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={milestoneProgress}
            sx={{
              height: 4,
              borderRadius: 2,
              backgroundColor: 'rgba(245,166,35,0.1)',
              '& .MuiLinearProgress-bar': {
                borderRadius: 2,
                background: 'linear-gradient(90deg, #f5a623, #ff6b35)',
              },
            }}
          />
          <Typography sx={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', mt: 0.5, textAlign: 'center' }}>
            {t('prizePool.rtsToNext', { rts: rtsToNextMilestone, milestone: nextMilestone })}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
