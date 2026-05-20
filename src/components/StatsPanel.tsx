import { Box, Typography } from '@mui/material';
import { GameState } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface StatsPanelProps {
  state: GameState;
}

/**
 * Statistics panel showing key metrics.
 */
export default function StatsPanel({ state }: StatsPanelProps) {
  const { t } = useLanguage();

  const formatTimeSince = (seconds: number): string => {
    if (seconds < 60) return `${seconds}s ${t('stats.ago')}`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ${seconds % 60}s ${t('stats.ago')}`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ${minutes % 60}m ${t('stats.ago')}`;
  };

  const stats = [
    {
      label: t('stats.totalRetweets'),
      value: state.totalRetweets.toLocaleString(),
      icon: '🔄',
      color: '#06b6d4',
    },
    {
      label: t('stats.prizePool'),
      value: `${state.prizePool.toLocaleString()} USDT`,
      icon: '💰',
      color: '#f5a623',
    },
    {
      label: t('stats.participants'),
      value: Math.floor(state.totalRetweets * 0.85).toLocaleString(),
      icon: '👥',
      color: '#8b5cf6',
    },
    {
      label: t('stats.lastRT'),
      value: state.lastRetweeter ? formatTimeSince(state.timeSinceLastRT) : '—',
      icon: '⏱',
      color: '#10b981',
    },
  ];

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
        gap: 2,
      }}
    >
      {stats.map((stat) => (
        <Box
          key={stat.label}
          className="glass-card"
          sx={{
            p: { xs: 2, md: 2.5 },
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            transition: 'all 0.3s ease',
            '&:hover': {
              borderColor: `${stat.color}33`,
              boxShadow: `0 0 20px ${stat.color}15`,
            },
          }}
        >
          <Typography sx={{ fontSize: '24px', mb: 0.5 }}>{stat.icon}</Typography>
          <Typography
            sx={{
              fontFamily: '"Orbitron", monospace',
              fontSize: { xs: '16px', md: '20px' },
              fontWeight: 700,
              color: stat.color,
              lineHeight: 1.2,
            }}
          >
            {stat.value}
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: '10px', md: '11px' },
              color: 'rgba(255,255,255,0.35)',
              mt: 0.5,
              letterSpacing: '0.5px',
            }}
          >
            {stat.label}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
