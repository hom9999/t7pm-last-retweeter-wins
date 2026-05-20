/**
 * Internationalization - all translation text (Chinese/English bilingual).
 */

export type Locale = 'en' | 'zh';

type TranslationMap = {
  header: {
    web3Community: string;
    lastRetweeterWins: string;
    live: string;
    connecting: string;
    offline: string;
  };
  countdown: {
    timeRemaining: string;
    gameOver: string;
    hurry: string;
    eachRtAdds: string;
    lastRetweeterWon: string;
  };
  prizePool: {
    title: string;
    progressToCap: string;
    nextMilestone: string;
    rtsToNext: string;
  };
  retweetFeed: {
    title: string;
    rts: string;
    waiting: string;
    last: string;
    now: string;
  };
  stats: {
    totalRetweets: string;
    prizePool: string;
    participants: string;
    lastRT: string;
    ago: string;
  };
  rules: {
    title: string;
    fomo3dCountdown: string;
    fomo3dDesc: string;
    winnerSelection: string;
    winnerDesc: string;
    prizePoolGrowth: string;
    prizeGrowthDesc: string;
    participationReq: string;
    followT7pm: string;
    retweetOfficial: string;
    stayFollowed: string;
    viewTweet: string;
    prizeTiers: string;
  };
  tweetCard: {
    eventTweet: string;
    monitoring: string;
    reposts: string;
    likes: string;
    views: string;
    retweetToEnter: string;
    retweetOnX: string;
  };
  footer: {
    retweetWin: string;
    followToParticipate: string;
    restartGame: string;
    viewTweetOnX: string;
    dataFromAPI: string;
    waitingForBackend: string;
    copyright: string;
  };
  winner: {
    winner: string;
    currentLeader: string;
    winnerExclamation: string;
    lastRetweeterWinsPrize: string;
  };
};

export const locales: Record<Locale, TranslationMap> = {
  en: {
    header: {
      web3Community: 'Web3 Community',
      lastRetweeterWins: 'Last Retweeter Wins',
      live: 'LIVE',
      connecting: 'CONNECTING',
      offline: 'OFFLINE',
    },
    countdown: {
      timeRemaining: 'TIME REMAINING',
      gameOver: 'GAME OVER',
      hurry: '⚠️ HURRY! Clock is running low!',
      eachRtAdds: 'Each RT adds 5 minutes to the clock',
      lastRetweeterWon: 'The last retweeter has won!',
    },
    prizePool: {
      title: 'PRIZE POOL',
      progressToCap: 'Progress to cap',
      nextMilestone: 'Next prize milestone',
      rtsToNext: '{rts} RTs to next +50 USDT (at {milestone} RTs)',
    },
    retweetFeed: {
      title: 'LIVE FEED',
      rts: 'RTs',
      waiting: 'Waiting for the first retweet...',
      last: 'LAST',
      now: 'now',
    },
    stats: {
      totalRetweets: 'Total Retweets',
      prizePool: 'Prize Pool',
      participants: 'Participants',
      lastRT: 'Last RT',
      ago: 'ago',
    },
    rules: {
      title: 'HOW IT WORKS',
      fomo3dCountdown: 'Countdown',
      fomo3dDesc: 'Initial countdown: 30 minutes. Each new RT adds 5 minutes. When the clock hits zero with no new RTs for 5 minutes, the game ends.',
      winnerSelection: 'Winner Selection',
      winnerDesc: 'The LAST person to retweet before the countdown expires wins the entire prize pool.',
      prizePoolGrowth: 'Prize Pool Growth',
      prizeGrowthDesc: 'Starts at 100 USDT. Every 100 RTs adds 50 USDT. Cap at 2,000 USDT. More RTs = bigger rewards!',
      participationReq: 'Participation Requirements',
      followT7pm: 'Follow @T7PMCOM on Twitter',
      retweetOfficial: 'Retweet the official event tweet',
      stayFollowed: 'Stay followed until the event ends',
      viewTweet: 'View event tweet on X →',
      prizeTiers: 'Prize Tiers',
    },
    tweetCard: {
      eventTweet: 'Event Tweet',
      monitoring: 'MONITORING',
      reposts: 'Reposts',
      likes: 'Likes',
      views: 'Views',
      retweetToEnter: 'Retweet this tweet to enter the game ↗',
      retweetOnX: 'Retweet on X',
    },
    footer: {
      retweetWin: '🔄 Retweet & Win',
      followToParticipate: 'Follow @T7PMCOM to participate',
      restartGame: '🔄 Restart Game',
      viewTweetOnX: 'View Tweet on X',
      dataFromAPI: 'Live data from SocialData API',
      waitingForBackend: 'Waiting for data source',
      copyright: '© 2026 T7PM. All rights reserved. Last Retweeter Wins — A Web3 Community Event.',
    },
    winner: {
      winner: 'WINNER',
      currentLeader: 'CURRENT LEADER',
      winnerExclamation: 'WINNER!',
      lastRetweeterWinsPrize: 'The last retweeter wins the prize!',
    },
  },
  zh: {
    header: {
      web3Community: 'Web3 社区',
      lastRetweeterWins: '最后转发者获胜',
      live: '直播中',
      connecting: '连接中',
      offline: '离线',
    },
    countdown: {
      timeRemaining: '剩余时间',
      gameOver: '游戏结束',
      hurry: '⚠️ 快！倒计时快归零了！',
      eachRtAdds: '每次转发增加 5 分钟',
      lastRetweeterWon: '最后转发者获胜！',
    },
    prizePool: {
      title: '奖池',
      progressToCap: '距封顶进度',
      nextMilestone: '下一个奖池里程碑',
      rtsToNext: '再需 {rts} RT 解锁 +50 USDT（{milestone} RT 时）',
    },
    retweetFeed: {
      title: '实时动态',
      rts: '转发',
      waiting: '等待第一个转发...',
      last: '最后',
      now: '刚刚',
    },
    stats: {
      totalRetweets: '总转发数',
      prizePool: '奖池',
      participants: '参与人数',
      lastRT: '上次转发',
      ago: '前',
    },
    rules: {
      title: '活动规则',
      fomo3dCountdown: '倒计时',
      fomo3dDesc: '初始倒计时 30 分钟。每次新增转发增加 5 分钟。倒计时归零且 5 分钟内无新增转发，游戏结束。',
      winnerSelection: '获胜规则',
      winnerDesc: '倒计时结束前，最后一个转发的用户赢得全部奖池。',
      prizePoolGrowth: '奖池增长',
      prizeGrowthDesc: '初始 100 USDT。每新增 100 RT 增加 50 USDT。封顶 2,000 USDT。越多转发，奖池越大！',
      participationReq: '参与条件',
      followT7pm: '关注 @T7PMCOM Twitter 账号',
      retweetOfficial: '转发官方活动推文',
      stayFollowed: '保持关注直到活动结束',
      viewTweet: '在 X 上查看活动推文 →',
      prizeTiers: '奖金档位',
    },
    tweetCard: {
      eventTweet: '活动推文',
      monitoring: '监控中',
      reposts: '转发',
      likes: '点赞',
      views: '浏览',
      retweetToEnter: '转发此推文参与活动 ↗',
      retweetOnX: '在 X 上转发',
    },
    footer: {
      retweetWin: '🔄 转发赢奖',
      followToParticipate: '关注 @T7PMCOM 参与活动',
      restartGame: '🔄 重新开始',
      viewTweetOnX: '在 X 上查看推文',
      dataFromAPI: '实时数据来自 SocialData API',
      waitingForBackend: '等待数据源连接',
      copyright: '© 2026 T7PM. 保留所有权利。最后转发者获胜 — Web3 社区活动。',
    },
    winner: {
      winner: '获胜者',
      currentLeader: '当前领先者',
      winnerExclamation: '获胜！',
      lastRetweeterWinsPrize: '最后转发者赢得奖励！',
    },
  },
};
