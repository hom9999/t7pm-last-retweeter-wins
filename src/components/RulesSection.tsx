import { Box, Typography, Chip } from '@mui/material';
import { useLanguage } from '../i18n/LanguageContext';

interface RulesSectionProps {
  tweetUrl: string;
}

/**
 * Activity rules and participation requirements section.
 */
export default function RulesSection({ tweetUrl }: RulesSectionProps) {
  const { t } = useLanguage();
  const link = tweetUrl || 'https://x.com/T7PMCOM';

  const rules = [
    {
      icon: '⏱',
      title: t('rules.fomo3dCountdown'),
      description: t('rules.fomo3dDesc'),
    },
    {
      icon: '🏆',
      title: t('rules.winnerSelection'),
      description: t('rules.winnerDesc'),
    },
    {
      icon: '💰',
      title: t('rules.prizePoolGrowth'),
      description: t('rules.prizeGrowthDesc'),
    },
  ];

  const requirements = [
    { icon: '✅', text: t('rules.followT7pm') },
    { icon: '🔄', text: t('rules.retweetOfficial') },
    { icon: '👀', text: t('rules.stayFollowed') },
  ];

  return (
    <Box
      className="glass-card"
      sx={{ p: { xs: 3, md: 4 } }}
    >
      {/* Section title */}
      <Typography
        sx={{
          fontFamily: '"Orbitron", monospace',
          fontSize: { xs: '14px', md: '16px' },
          color: 'rgba(255,255,255,0.6)',
          letterSpacing: '2px',
          textTransform: 'uppercase',
          mb: 3,
        }}
      >
        📜 {t('rules.title')}
      </Typography>

      {/* Rules */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mb: 3 }}>
        {rules.map((rule, index) => (
          <Box
            key={index}
            sx={{
              display: 'flex',
              gap: 2,
              p: 2,
              borderRadius: '10px',
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(30,30,46,0.5)',
            }}
          >
            <Typography sx={{ fontSize: '24px', lineHeight: 1, flexShrink: 0 }}>
              {rule.icon}
            </Typography>
            <Box>
              <Typography
                sx={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#f5a623',
                  mb: 0.5,
                }}
              >
                {rule.title}
              </Typography>
              <Typography
                sx={{
                  fontSize: '13px',
                  color: 'rgba(255,255,255,0.5)',
                  lineHeight: 1.6,
                }}
              >
                {rule.description}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>

      {/* Participation Requirements */}
      <Box
        sx={{
          p: 2.5,
          borderRadius: '10px',
          background: 'rgba(245,166,35,0.05)',
          border: '1px solid rgba(245,166,35,0.15)',
        }}
      >
        <Typography
          sx={{
            fontSize: '12px',
            fontWeight: 700,
            color: '#f5a623',
            letterSpacing: '1px',
            textTransform: 'uppercase',
            mb: 1.5,
          }}
        >
          {t('rules.participationReq')}
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {requirements.map((req, index) => (
            <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography sx={{ fontSize: '14px' }}>{req.icon}</Typography>
              <Typography sx={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)' }}>
                {req.text}
              </Typography>
            </Box>
          ))}
          <Box
            component="a"
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              mt: 1,
              textDecoration: 'none',
            }}
          >
            <Typography sx={{ fontSize: '14px' }}>🔗</Typography>
            <Typography
              sx={{
                fontSize: '12px',
                color: '#1d9bf0',
                textDecoration: 'none',
                '&:hover': { textDecoration: 'underline' },
              }}
            >
              {t('rules.viewTweet')}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Prize tiers */}
      <Box sx={{ mt: 3 }}>
        <Typography
          sx={{
            fontSize: '12px',
            fontWeight: 700,
            color: '#8b5cf6',
            letterSpacing: '1px',
            textTransform: 'uppercase',
            mb: 1.5,
          }}
        >
          {t('rules.prizeTiers')}
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <Chip
            label="0 RT → 100 USDT"
            size="small"
            sx={{
              background: 'rgba(139,92,246,0.1)',
              color: '#8b5cf6',
              border: '1px solid rgba(139,92,246,0.2)',
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: '11px',
            }}
          />
          <Chip
            label="100 RT → 150 USDT"
            size="small"
            sx={{
              background: 'rgba(245,166,35,0.1)',
              color: '#f5a623',
              border: '1px solid rgba(245,166,35,0.2)',
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: '11px',
            }}
          />
          <Chip
            label="1,000 RT → 600 USDT"
            size="small"
            sx={{
              background: 'rgba(255,107,53,0.1)',
              color: '#ff6b35',
              border: '1px solid rgba(255,107,53,0.2)',
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: '11px',
            }}
          />
          <Chip
            label="3,000 RT → 1,600 USDT"
            size="small"
            sx={{
              background: 'rgba(6,182,212,0.1)',
              color: '#06b6d4',
              border: '1px solid rgba(6,182,212,0.2)',
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: '11px',
            }}
          />
          <Chip
            label="CAP: 2,000 USDT"
            size="small"
            sx={{
              background: 'rgba(16,185,129,0.1)',
              color: '#10b981',
              border: '1px solid rgba(16,185,129,0.2)',
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: '11px',
            }}
          />
        </Box>
      </Box>
    </Box>
  );
}
