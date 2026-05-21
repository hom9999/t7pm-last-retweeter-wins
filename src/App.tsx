import { Box, Container } from '@mui/material';
import Header from './components/Header';
import CountdownTimer from './components/CountdownTimer';
import PrizePool from './components/PrizePool';
import RetweetFeed from './components/RetweetFeed';
import StatsPanel from './components/StatsPanel';
import EventTweetCard from './components/EventTweetCard';
import RulesSection from './components/RulesSection';
import Footer from './components/Footer';
import WinnerBanner from './components/WinnerBanner';
import WinnerCelebration from './components/WinnerCelebration';
import ParticleBackground from './components/ParticleBackground';
import { useGameState } from './hooks/useGameState';
import { LanguageProvider } from './i18n/LanguageContext';

/**
 * Main application content (separated for LanguageProvider wrapping).
 */
function AppContent() {
  const { state, newRTEvent, resetGame, connectionStatus } = useGameState();

  const hasNewRT = newRTEvent !== null;

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: '#0a0a0f',
        position: 'relative',
      }}
      className="bg-grid"
    >
      {/* Background particles */}
      <ParticleBackground />

      {/* Main content */}
      <Box sx={{ position: 'relative', zIndex: 1 }}>
        <Header connectionStatus={connectionStatus} />

        <Container
          maxWidth="lg"
          sx={{
            py: { xs: 2, md: 4 },
            px: { xs: 2, md: 3 },
          }}
        >
          {/* Countdown Timer - Hero Section */}
          <Box
            sx={{
              mb: { xs: 3, md: 4 },
              borderRadius: '20px',
              background: 'rgba(18,18,26,0.6)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(30,30,46,0.5)',
              overflow: 'hidden',
            }}
          >
            <CountdownTimer state={state} newRTEvent={hasNewRT} />

            {/* Winner Banner */}
            <Box sx={{ px: { xs: 2, md: 4 }, pb: 3 }}>
              <WinnerBanner state={state} />
            </Box>
          </Box>

          {/* Stats Row */}
          <Box sx={{ mb: { xs: 3, md: 4 } }}>
            <StatsPanel state={state} />
          </Box>

          {/* Event Tweet Card */}
          <Box sx={{ mb: { xs: 3, md: 4 } }}>
            <EventTweetCard state={state} />
          </Box>

          {/* Main Content Grid: Prize Pool + Retweet Feed */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1.2fr' },
              gap: { xs: 2, md: 3 },
              mb: { xs: 3, md: 4 },
            }}
          >
            <PrizePool state={state} newRTEvent={hasNewRT} />
            <RetweetFeed state={state} newRTEvent={newRTEvent} />
          </Box>

          {/* Rules Section */}
          <Box sx={{ mb: { xs: 3, md: 4 } }}>
            <RulesSection tweetUrl={state.tweetUrl} />
          </Box>
        </Container>

        <Footer
          gamePhase={state.phase}
          connectionStatus={connectionStatus}
          onResetGame={resetGame}
          tweetUrl={state.tweetUrl}
        />
      </Box>

      {/* Winner celebration overlay */}
      <WinnerCelebration
        gamePhase={state.phase}
        winnerName={state.lastRetweeter?.displayName ?? null}
      />
    </Box>
  );
}

/**
 * Root App component - wraps content with LanguageProvider.
 */
export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
