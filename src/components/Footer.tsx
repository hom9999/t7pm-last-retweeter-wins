import { Box, Typography, Button } from '@mui/material';
import { ConnectionStatus, GamePhase } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface FooterProps {
  gamePhase: GamePhase;
  connectionStatus: ConnectionStatus;
  onResetGame: () => void;
  tweetUrl: string;
}

/**
 * Footer with CTA button, connection info, and branding.
 */
export default function Footer({
  gamePhase,
  connectionStatus,
  onResetGame,
  tweetUrl,
}: FooterProps) {
  const { t } = useLanguage();
  const isConnected = connectionStatus === 'connected';
  const tweetLink = tweetUrl || 'https://x.com/T7PMCOM';

  return (
    <Box
      sx={{
        py: { xs: 3, md: 4 },
        px: { xs: 2, md: 4 },
        borderTop: '1px solid rgba(30, 30, 46, 0.8)',
        background: 'rgba(10, 10, 15, 0.9)',
        backdropFilter: 'blur(10px)',
      }}
    >
      {/* CTA + Controls */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
          mb: 3,
        }}
      >
        {/* Participate button */}
        <Button
          variant="contained"
          href={tweetLink}
          target="_blank"
          rel="noopener noreferrer"
          sx={{
            px: 4,
            py: 1.5,
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #f5a623, #ff6b35)',
            color: '#0a0a0f',
            fontWeight: 700,
            fontSize: '14px',
            fontFamily: '"Orbitron", monospace',
            letterSpacing: '1px',
            textTransform: 'uppercase',
            boxShadow: '0 0 20px rgba(245,166,35,0.3)',
            '&:hover': {
              background: 'linear-gradient(135deg, #ff6b35, #f5a623)',
              boxShadow: '0 0 30px rgba(245,166,35,0.5)',
            },
          }}
        >
          {t('footer.retweetWin')}
        </Button>

        {/* Follow prompt */}
        <Typography
          sx={{
            fontSize: '13px',
            color: 'rgba(255,255,255,0.4)',
          }}
        >
          {t('footer.followToParticipate')}
        </Typography>
      </Box>

      {/* Controls */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
          mb: 3,
          flexWrap: 'wrap',
        }}
      >
        {gamePhase === 'ended' && (
          <Button
            variant="outlined"
            onClick={onResetGame}
            size="small"
            sx={{
              borderColor: 'rgba(139,92,246,0.3)',
              color: '#8b5cf6',
              fontSize: '11px',
              '&:hover': {
                borderColor: '#8b5cf6',
                background: 'rgba(139,92,246,0.08)',
              },
            }}
          >
            {t('footer.restartGame')}
          </Button>
        )}
      </Box>

      {/* Connection info */}
      <Box
        sx={{
          textAlign: 'center',
          mb: 3,
          px: 2,
        }}
      >
        <Typography sx={{ fontSize: '11px', color: 'rgba(255,255,255,0.25)' }}>
          {isConnected ? t('footer.dataFromAPI') : t('footer.waitingForBackend')} ·{' '}
          <Box
            component="a"
            href={tweetLink}
            target="_blank"
            rel="noopener noreferrer"
            sx={{ color: 'rgba(245,166,35,0.5)', textDecoration: 'underline' }}
          >
            {t('footer.viewTweetOnX')}
          </Box>
        </Typography>
      </Box>

      {/* Branding */}
      <Box sx={{ textAlign: 'center' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1,
            mb: 1,
          }}
        >
          <Box
            sx={{
              width: 24,
              height: 24,
              borderRadius: '6px',
              background: 'linear-gradient(135deg, #f5a623, #ff6b35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 900,
              fontSize: '10px',
              color: '#0a0a0f',
              fontFamily: '"Orbitron", monospace',
            }}
          >
            T7
          </Box>
          <Typography
            sx={{
              fontFamily: '"Orbitron", monospace',
              fontSize: '12px',
              fontWeight: 600,
              color: 'rgba(255,255,255,0.3)',
            }}
          >
            T7PM
          </Typography>
        </Box>
        <Typography
          sx={{
            fontSize: '11px',
            color: 'rgba(255,255,255,0.15)',
          }}
        >
          {t('footer.copyright')}
        </Typography>
      </Box>
    </Box>
  );
}
