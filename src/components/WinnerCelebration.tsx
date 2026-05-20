import { useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { GamePhase } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface WinnerCelebrationProps {
  gamePhase: GamePhase;
  winnerName: string | null;
}

/**
 * Confetti celebration effect when a winner is determined.
 */
export default function WinnerCelebration({ gamePhase, winnerName }: WinnerCelebrationProps) {
  const { t } = useLanguage();
  const hasFiredRef = useRef(false);

  // Reset ref when game is not ended (e.g., after restart)
  useEffect(() => {
    if (gamePhase !== 'ended') {
      hasFiredRef.current = false;
    }
  }, [gamePhase]);

  useEffect(() => {
    if (gamePhase !== 'ended' || hasFiredRef.current) return;

    hasFiredRef.current = true;

    // Fire confetti burst
    const duration = 5000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors: ['#f5a623', '#ff6b35', '#8b5cf6', '#06b6d4', '#10b981'],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors: ['#f5a623', '#ff6b35', '#8b5cf6', '#06b6d4', '#10b981'],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();

    // Big initial burst
    confetti({
      particleCount: 100,
      spread: 100,
      origin: { y: 0.6 },
      colors: ['#f5a623', '#ff6b35', '#8b5cf6', '#06b6d4', '#10b981'],
    });
  }, [gamePhase]);

  if (gamePhase !== 'ended') return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Winner overlay */}
      <div
        style={{
          background: 'rgba(10,10,15,0.85)',
          backdropFilter: 'blur(10px)',
          borderRadius: '24px',
          padding: '40px 60px',
          textAlign: 'center',
          border: '2px solid rgba(245,166,35,0.4)',
          boxShadow: '0 0 60px rgba(245,166,35,0.2)',
          pointerEvents: 'auto',
          animation: 'slideIn 0.6s ease-out',
        }}
      >
        <div style={{ fontSize: '64px', marginBottom: '16px' }}>🏆</div>
        <div
          style={{
            fontFamily: '"Orbitron", monospace',
            fontSize: '20px',
            fontWeight: 700,
            background: 'linear-gradient(135deg, #f5a623, #ff6b35, #8b5cf6)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '3px',
            marginBottom: '8px',
          }}
        >
          {t('winner.winnerExclamation')}
        </div>
        <div
          style={{
            fontSize: '24px',
            fontWeight: 600,
            color: '#f5a623',
            marginBottom: '8px',
          }}
        >
          {winnerName || 'Unknown Hero'}
        </div>
        <div
          style={{
            fontSize: '14px',
            color: 'rgba(255,255,255,0.4)',
          }}
        >
          {t('winner.lastRetweeterWinsPrize')}
        </div>
      </div>
    </div>
  );
}
