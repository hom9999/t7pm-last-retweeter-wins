import { Box, Typography } from '@mui/material';
import { GameState } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface CountdownTimerProps {
  state: GameState;
  newRTEvent: boolean;
}

/**
 * Core countdown timer display with animations.
 */
export default function CountdownTimer({ state, newRTEvent }: CountdownTimerProps) {
  const { t } = useLanguage();
  const isCritical = state.countdownSeconds < 300 && state.countdownSeconds > 0; // < 5 min
  const isGrace = state.phase === 'grace';
  const isEnded = state.phase === 'ended';

  // During grace period, show grace countdown
  const displaySeconds = isGrace ? state.graceRemaining : state.countdownSeconds;
  const minutes = Math.floor(displaySeconds / 60);
  const seconds = displaySeconds % 60;

  const formatDigit = (n: number): string => n.toString().padStart(2, '0');

  return (
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        py: { xs: 4, md: 6 },
        px: 2,
      }}
    >
      {/* Background glow effect */}
      <Box
        sx={{
          position: 'absolute',
          width: { xs: '300px', md: '500px' },
          height: { xs: '300px', md: '500px' },
          borderRadius: '50%',
          background: isCritical || isGrace
            ? 'radial-gradient(circle, rgba(255,59,48,0.15) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(245,166,35,0.1) 0%, transparent 70%)',
          filter: 'blur(40px)',
          zIndex: 0,
          transition: 'all 1s ease',
        }}
      />

      {/* Flash overlay on new RT */}
      {newRTEvent && (
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle, rgba(245,166,35,0.3) 0%, transparent 60%)',
            animation: 'flash 0.5s ease-out forwards',
            zIndex: 1,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Label */}
      <Typography
        sx={{
          fontFamily: '"Orbitron", monospace',
          fontSize: { xs: '12px', md: '16px' },
          color: 'rgba(255,255,255,0.5)',
          letterSpacing: '4px',
          textTransform: 'uppercase',
          mb: 2,
          zIndex: 2,
        }}
      >
        {isEnded ? `🏆 ${t('countdown.gameOver')}` : isGrace ? `⏳ Grace Period` : `⏱ ${t('countdown.timeRemaining')}`}
      </Typography>

      {/* Main countdown digits */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: { xs: 1, md: 2 },
          zIndex: 2,
        }}
      >
        {/* Minutes */}
        <DigitBox value={formatDigit(minutes)} isCritical={isCritical} isEnded={isEnded} />

        {/* Colon separator */}
        <Typography
          className={isCritical ? 'critical-pulse' : 'normal-pulse'}
          sx={{
            fontFamily: '"Orbitron", monospace',
            fontSize: { xs: '48px', md: '96px' },
            fontWeight: 900,
            color: isCritical ? '#ff3b30' : isEnded ? '#8b5cf6' : '#f5a623',
            animation: isCritical ? 'criticalPulse 1s ease-in-out infinite' : 'normalPulse 2s ease-in-out infinite',
            zIndex: 2,
          }}
        >
          :
        </Typography>

        {/* Seconds */}
        <DigitBox value={formatDigit(seconds)} isCritical={isCritical} isEnded={isEnded} />
      </Box>

      {/* Sub-label */}
      <Typography
        sx={{
          fontFamily: '"Inter", sans-serif',
          fontSize: { xs: '11px', md: '14px' },
          color: isCritical ? 'rgba(255,59,48,0.7)' : 'rgba(255,255,255,0.3)',
          mt: 2,
          zIndex: 2,
        }}
      >
        {isEnded
          ? t('countdown.lastRetweeterWon')
          : isGrace
            ? 'A new RT can extend the countdown!'
            : isCritical
              ? t('countdown.hurry')
              : t('countdown.eachRtAdds')}
      </Typography>
    </Box>
  );
}

/** Individual digit display box */
function DigitBox({ value, isCritical, isEnded }: { value: string; isCritical: boolean; isEnded: boolean }) {
  return (
    <Box
      sx={{
        display: 'flex',
        gap: { xs: 0.5, md: 1 },
      }}
    >
      {value.split('').map((char, idx) => (
        <Box
          key={idx}
          sx={{
            width: { xs: '52px', sm: '72px', md: '110px' },
            height: { xs: '72px', sm: '96px', md: '140px' },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '12px',
            background: isEnded
              ? 'linear-gradient(180deg, rgba(139,92,246,0.15) 0%, rgba(139,92,246,0.05) 100%)'
              : isCritical
                ? 'linear-gradient(180deg, rgba(255,59,48,0.15) 0%, rgba(255,59,48,0.05) 100%)'
                : 'linear-gradient(180deg, rgba(245,166,35,0.12) 0%, rgba(245,166,35,0.03) 100%)',
            border: isEnded
              ? '1px solid rgba(139,92,246,0.3)'
              : isCritical
                ? '1px solid rgba(255,59,48,0.3)'
                : '1px solid rgba(245,166,35,0.2)',
            boxShadow: isCritical
              ? '0 0 20px rgba(255,59,48,0.2), inset 0 0 20px rgba(255,59,48,0.05)'
              : '0 0 15px rgba(245,166,35,0.1), inset 0 0 15px rgba(245,166,35,0.03)',
            transition: 'all 0.5s ease',
          }}
        >
          <Typography
            className={isCritical ? 'critical-pulse' : 'normal-pulse'}
            sx={{
              fontFamily: '"Orbitron", monospace',
              fontSize: { xs: '36px', sm: '52px', md: '80px' },
              fontWeight: 900,
              color: isEnded ? '#8b5cf6' : isCritical ? '#ff3b30' : '#f5a623',
              lineHeight: 1,
            }}
          >
            {char}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
