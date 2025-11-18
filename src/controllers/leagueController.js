import League from '../models/League.js';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import Reward from '../models/Reward.js';

// Get league leaderboard
export const getLeagueLeaderboard = async (req, res) => {
  try {
    const { leagueId } = req.params;

    const league = await League.findById(leagueId)
      .populate('players.userId', 'username avatar currentLeague')
      .sort({ 'players.points': -1 });

    if (!league) {
      return res.status(404).json({
        success: false,
        message: 'League not found'
      });
    }

    // Sort players by points
    league.players.sort((a, b) => b.points - a.points);
    
    // Assign ranks
    league.players.forEach((player, index) => {
      player.rank = index + 1;
    });

    await league.save();

    res.status(200).json({
      success: true,
      data: {
        league: {
          name: league.name,
          seasonStart: league.seasonStart,
          seasonEnd: league.seasonEnd,
          rewards: league.rewards
        },
        leaderboard: league.players
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Add league points (called after match completion)
export const addLeaguePoints = async (req, res) => {
  try {
    const { userId, points, leagueName } = req.body;

    // Find or create league
    let league = await League.findOne({
      name: leagueName,
      isActive: true,
      seasonEnd: { $gt: new Date() }
    });

    if (!league) {
      // Create new league season if doesn't exist
      const seasonStart = new Date();
      const seasonEnd = new Date();
      seasonEnd.setDate(seasonEnd.getDate() + 7); // 7 days season

      league = await League.create({
        name: leagueName,
        seasonStart,
        seasonEnd,
        isActive: true
      });
    }

    // Find or add player to league
    let playerIndex = league.players.findIndex(
      p => p.userId.toString() === userId.toString()
    );

    if (playerIndex === -1) {
      league.players.push({
        userId,
        points: points,
        rank: 0
      });
    } else {
      league.players[playerIndex].points += points;
    }

    // Update user's league points
    const user = await User.findById(userId);
    if (user) {
      user.leaguePoints += points;
      await user.save();
    }

    await league.save();

    res.status(200).json({
      success: true,
      message: 'League points added successfully',
      data: {
        league: league.name,
        pointsAdded: points,
        totalPoints: league.players.find(p => p.userId.toString() === userId.toString())?.points || points
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Weekly reset and rewards distribution
export const resetSeason = async (req, res) => {
  try {
    const leagues = await League.find({
      isActive: true,
      seasonEnd: { $lte: new Date() }
    }).populate('players.userId');

    for (const league of leagues) {
      // Sort players by points
      league.players.sort((a, b) => b.points - a.points);

      // Assign ranks
      league.players.forEach((player, index) => {
        player.previousRank = player.rank;
        player.rank = index + 1;
      });

      // Distribute rewards
      for (let i = 0; i < league.players.length; i++) {
        const player = league.players[i];
        let rewardAmount = 0;

        if (i === 0) rewardAmount = league.rewards.first;
        else if (i === 1) rewardAmount = league.rewards.second;
        else if (i === 2) rewardAmount = league.rewards.third;
        else if (i < 10) rewardAmount = league.rewards.top10;
        else if (i < 50) rewardAmount = league.rewards.top50;

        if (rewardAmount > 0) {
          const user = await User.findById(player.userId);
          if (user) {
            const balanceBefore = user.diamonds;
            user.diamonds += rewardAmount;
            
            // Promotion/Demotion logic
            const leagues = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond'];
            const currentIndex = leagues.indexOf(user.currentLeague);
            
            if (i < 10 && currentIndex < leagues.length - 1) {
              // Promote top 10
              user.currentLeague = leagues[currentIndex + 1];
            } else if (i >= league.players.length - 10 && currentIndex > 0) {
              // Demote bottom 10
              user.currentLeague = leagues[currentIndex - 1];
            }
            
            user.leaguePoints = 0; // Reset for new season
            await user.save();

            // Create transaction
            await Transaction.create({
              userId: player.userId,
              type: 'reward',
              amount: rewardAmount,
              currency: 'diamonds',
              reason: `League ${league.name} rank ${player.rank}`,
              leagueId: league._id,
              balanceBefore,
              balanceAfter: user.diamonds
            });

            // Create reward record
            await Reward.create({
              userId: player.userId,
              type: 'league',
              amount: rewardAmount,
              currency: 'diamonds',
              reason: `League ${league.name} rank ${player.rank}`,
              rank: player.rank,
              leagueId: league._id,
              isClaimed: true,
              claimedAt: new Date()
            });
          }
        }
      }

      // Reset league for new season
      league.isActive = false;
      const newSeasonStart = new Date();
      const newSeasonEnd = new Date();
      newSeasonEnd.setDate(newSeasonEnd.getDate() + 7);

      await League.create({
        name: league.name,
        seasonStart: newSeasonStart,
        seasonEnd: newSeasonEnd,
        isActive: true,
        players: [],
        rewards: league.rewards
      });

      await league.save();
    }

    res.status(200).json({
      success: true,
      message: 'Season reset and rewards distributed successfully',
      data: {
        leaguesProcessed: leagues.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get current league for user
export const getUserLeague = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);

    const league = await League.findOne({
      name: user.currentLeague,
      isActive: true
    })
      .populate('players.userId', 'username avatar')
      .sort({ 'players.points': -1 });

    if (!league) {
      return res.status(404).json({
        success: false,
        message: 'League not found'
      });
    }

    // Find user's position
    const userPlayer = league.players.find(
      p => p.userId._id.toString() === userId.toString()
    );

    res.status(200).json({
      success: true,
      data: {
        league: {
          name: league.name,
          seasonStart: league.seasonStart,
          seasonEnd: league.seasonEnd
        },
        userPosition: userPlayer ? {
          rank: userPlayer.rank,
          points: userPlayer.points
        } : null,
        leaderboard: league.players.slice(0, 10) // Top 10
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


