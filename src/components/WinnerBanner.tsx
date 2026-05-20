import { Box, Typography } from '@mui/material';
import { GameState } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface WinnerBannerProps {
  state: GameState;
}

/**
 * Shows the current last retweeter as the potential winner.
 */
export default function WinnerBanner({ state }: WinnerBannerProps) {
  const { t } = useLanguage();

  if (!state.lastRetweeter) return null;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        py: 2,
        px: 3,
        borderRadius: '16px',
        background: state.phase === 'ended'
          ? 'linear-gradient(135deg, rgba(245,166,35,0.15), rgba(139,92,246,0.15))'
          : 'linear-gradient(135deg, rgba(245,166,35,0.08), rgba(255,107,53,0.05))',
        border: state.phase === 'ended'
          ? '2px solid rgba(245,166,35,0.4)'
          : '1px solid rgba(245,166,35,0.15)',
        boxShadow: state.phase === 'ended'
          ? '0 0 40px rgba(245,166,35,0.15)'
          : 'none',
        transition: 'all 0.5s ease',
      }}
    >
      <Typography sx={{ fontSize: '28px' }}>👑</Typography>
      <Box>
        <Typography
          sx={{
            fontFamily: '"Orbitron", monospace',
            fontSize: { xs: '11px', md: '12px' },
            color: 'rgba(255,255,255,0.4)',
            letterSpacing: '2px',
            textTransform: 'uppercase',
          }}
        >
          {state.phase === 'ended' ? `🏆 ${t('winner.winner')}` : t('winner.currentLeader')}
        </Typography>
        <Typography
          sx={{
            fontSize: { xs: '16px', md: '20px' },
            fontWeight: 700,
            color: '#f5a623',
            mt: 0.25,
          }}
        >
          {state.lastRetweeter.displayName}
        </Typography>
        <Typography
          sx={{
            fontSize: '12px',
            color: 'rgba(255,255,255,0.3)',
          }}
        >
          @{state.lastRetweeter.username}
        </Typography>
      </Box>
    </Box>
  );
}
