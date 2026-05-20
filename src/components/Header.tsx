import { Typography, Box, Chip } from '@mui/material';
import { ConnectionStatus } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface HeaderProps {
  connectionStatus: ConnectionStatus;
}

/**
 * Header component with T7PM branding, event title, language switcher, and connection status.
 */
export default function Header({ connectionStatus }: HeaderProps) {
  const { locale, setLocale, t } = useLanguage();

  const isConnected = connectionStatus === 'connected';
  const isConnecting = connectionStatus === 'connecting';

  return (
    <Box
      sx={{
        py: { xs: 2, md: 3 },
        px: { xs: 2, md: 4 },
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid rgba(30, 30, 46, 0.8)',
        background: 'rgba(10, 10, 15, 0.9)',
        backdropFilter: 'blur(10px)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      {/* Logo + Brand */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box
          sx={{
            width: { xs: 40, md: 48 },
            height: { xs: 40, md: 48 },
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #f5a623, #ff6b35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 900,
            fontSize: { xs: '16px', md: '20px' },
            color: '#0a0a0f',
            fontFamily: '"Orbitron", monospace',
          }}
        >
          T7
        </Box>
        <Box>
          <Typography
            variant="h6"
            sx={{
              fontFamily: '"Orbitron", monospace',
              fontWeight: 700,
              fontSize: { xs: '14px', md: '18px' },
              background: 'linear-gradient(135deg, #f5a623, #ff6b35)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            T7PM
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: '10px', md: '12px' },
              color: 'rgba(255,255,255,0.4)',
              letterSpacing: '2px',
              textTransform: 'uppercase',
            }}
          >
            {t('header.web3Community')}
          </Typography>
        </Box>
      </Box>

      {/* Event Title */}
      <Box sx={{ textAlign: 'center', flex: 1, mx: 2 }}>
        <Typography
          sx={{
            fontFamily: '"Orbitron", monospace',
            fontWeight: 800,
            fontSize: { xs: '16px', sm: '20px', md: '28px' },
            background: 'linear-gradient(135deg, #f5a623, #ff6b35, #8b5cf6)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textTransform: 'uppercase',
            letterSpacing: { xs: '1px', md: '3px' },
          }}
        >
          {t('header.lastRetweeterWins')}
        </Typography>
      </Box>

      {/* Right side: Language Switcher + Connection Status */}
      <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 1.5 }}>
        {/* Language Switcher */}
        <Box sx={{
          display: 'flex',
          borderRadius: '10px',
          overflow: 'hidden',
          border: '1px solid rgba(30,30,46,0.8)',
          background: 'rgba(18,18,26,0.6)',
        }}>
          <Box
            onClick={() => setLocale('en')}
            sx={{
              px: 1.5,
              py: 0.5,
              cursor: 'pointer',
              fontSize: '11px',
              fontWeight: 600,
              background: locale === 'en' ? 'rgba(245,166,35,0.15)' : 'transparent',
              color: locale === 'en' ? '#f5a623' : 'rgba(255,255,255,0.3)',
              borderRight: '1px solid rgba(30,30,46,0.8)',
              transition: 'all 0.2s ease',
              '&:hover': { background: 'rgba(245,166,35,0.08)' },
            }}
          >
            EN
          </Box>
          <Box
            onClick={() => setLocale('zh')}
            sx={{
              px: 1.5,
              py: 0.5,
              cursor: 'pointer',
              fontSize: '11px',
              fontWeight: 600,
              background: locale === 'zh' ? 'rgba(245,166,35,0.15)' : 'transparent',
              color: locale === 'zh' ? '#f5a623' : 'rgba(255,255,255,0.3)',
              transition: 'all 0.2s ease',
              '&:hover': { background: 'rgba(245,166,35,0.08)' },
            }}
          >
            中文
          </Box>
        </Box>

        {/* Connection status badge */}
        <Chip
          size="small"
          label={isConnected ? t('header.live') : isConnecting ? t('header.connecting') : t('header.offline')}
          sx={{
            background: isConnected
              ? 'rgba(16,185,129,0.1)'
              : isConnecting
                ? 'rgba(245,166,35,0.1)'
                : 'rgba(239,68,68,0.1)',
            color: isConnected
              ? '#10b981'
              : isConnecting
                ? '#f5a623'
                : '#ef4444',
            border: `1px solid ${
              isConnected
                ? 'rgba(16,185,129,0.3)'
                : isConnecting
                  ? 'rgba(245,166,35,0.3)'
                  : 'rgba(239,68,68,0.3)'
            }`,
            fontFamily: '"Orbitron", monospace',
            fontSize: '10px',
            fontWeight: 700,
            letterSpacing: '0.5px',
            '& .MuiChip-label': {
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
            },
          }}
          icon={
            <Box
              sx={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                backgroundColor: isConnected ? '#10b981' : isConnecting ? '#f5a623' : '#ef4444',
                animation: isConnected || isConnecting ? 'pulse 2s ease-in-out infinite' : 'none',
                ml: '4px',
              }}
            />
          }
        />
      </Box>
    </Box>
  );
}
