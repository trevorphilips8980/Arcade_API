import Tournament from '../models/Tournament.js';
import Game from '../models/Game.js';
import User from '../models/User.js';
import Match from '../models/Match.js';
import Transaction from '../models/Transaction.js';
import Reward from '../models/Reward.js';

// Create tournament
export const createTournament = async (req, res) => {
  try {
    const { gameId, type, stake } = req.body;
    const userId = req.user._id;

    // Validate game exists
    const game = await Game.findById(gameId);
    if (!game) {
      return res.status(404).json({
        success: false,
        message: 'Game not found'
      });
    }

    // Validate stake if diamond tournament
    if (type === 'diamond') {
      if (!stake || stake < game.minStake || stake > game.maxStake) {
        return res.status(400).json({
          success: false,
          message: `Stake must be between ${game.minStake} and ${game.maxStake} diamonds`
        });
      }

      // Check user has enough diamonds
      const user = await User.findById(userId);
      if (user.diamonds < stake) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient diamonds'
        });
      }
    }

    // Calculate prize pool
    const totalPrizePool = type === 'diamond' ? stake * game.multiplier : 0;
    const prizePool = {
      first: Math.floor(totalPrizePool * 0.5),
      second: Math.floor(totalPrizePool * 0.3),
      third: Math.floor(totalPrizePool * 0.15),
      fourth: Math.floor(totalPrizePool * 0.05)
    };

    // Create tournament
    const tournament = await Tournament.create({
      gameId,
      type,
      stake: type === 'diamond' ? stake : 0,
      prizePool,
      players: [{
        userId,
        score: 0
      }],
      currentPlayers: 1,
      status: 'waiting'
    });

    // Deduct diamonds if diamond tournament
    if (type === 'diamond') {
      const user = await User.findById(userId);
      const balanceBefore = user.diamonds;
      user.diamonds -= stake;
      await user.save();

      // Create transaction
      await Transaction.create({
        userId,
        type: 'spend',
        amount: stake,
        currency: 'diamonds',
        reason: 'Tournament entry',
        tournamentId: tournament._id,
        balanceBefore,
        balanceAfter: user.diamonds
      });
    }

    res.status(201).json({
      success: true,
      data: tournament
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Join tournament
export const joinTournament = async (req, res) => {
  try {
    const { tournamentId } = req.params;
    const userId = req.user._id;

    const tournament = await Tournament.findById(tournamentId).populate('gameId');
    if (!tournament) {
      return res.status(404).json({
        success: false,
        message: 'Tournament not found'
      });
    }

    // Check if tournament is joinable
    if (tournament.status !== 'waiting') {
      return res.status(400).json({
        success: false,
        message: 'Tournament is not accepting new players'
      });
    }

    // Check if user already joined
    const alreadyJoined = tournament.players.some(
      p => p.userId.toString() === userId.toString()
    );
    if (alreadyJoined) {
      return res.status(400).json({
        success: false,
        message: 'You have already joined this tournament'
      });
    }

    // Check if tournament is full
    if (tournament.currentPlayers >= tournament.maxPlayers) {
      return res.status(400).json({
        success: false,
        message: 'Tournament is full'
      });
    }

    // Check diamonds if diamond tournament
    if (tournament.type === 'diamond') {
      const user = await User.findById(userId);
      if (user.diamonds < tournament.stake) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient diamonds'
        });
      }

      // Deduct diamonds
      const balanceBefore = user.diamonds;
      user.diamonds -= tournament.stake;
      await user.save();

      // Create transaction
      await Transaction.create({
        userId,
        type: 'spend',
        amount: tournament.stake,
        currency: 'diamonds',
        reason: 'Tournament entry',
        tournamentId: tournament._id,
        balanceBefore,
        balanceAfter: user.diamonds
      });
    }

    // Add player to tournament
    tournament.players.push({
      userId,
      score: 0
    });
    tournament.currentPlayers += 1;

    // Start tournament if full
    if (tournament.currentPlayers >= tournament.maxPlayers) {
      tournament.status = 'matchmaking';
      tournament.matchmakingTime = new Date();
    }

    await tournament.save();

    res.status(200).json({
      success: true,
      data: tournament
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Get matchmaking status
export const getMatchmakingStatus = async (req, res) => {
  try {
    const { tournamentId } = req.params;
    const userId = req.user._id;

    const tournament = await Tournament.findById(tournamentId)
      .populate('gameId')
      .populate('players.userId', 'username avatar');

    if (!tournament) {
      return res.status(404).json({
        success: false,
        message: 'Tournament not found'
      });
    }

    // Check if user is in tournament
    const userInTournament = tournament.players.some(
      p => p.userId._id.toString() === userId.toString()
    );
    if (!userInTournament) {
      return res.status(403).json({
        success: false,
        message: 'You are not part of this tournament'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        tournament,
        opponents: tournament.players.filter(
          p => p.userId._id.toString() !== userId.toString()
        ),
        status: tournament.status
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Submit score
export const submitScore = async (req, res) => {
  try {
    const { tournamentId } = req.params;
    const { score } = req.body;
    const userId = req.user._id;

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({
        success: false,
        message: 'Tournament not found'
      });
    }

    // Find player in tournament
    const playerIndex = tournament.players.findIndex(
      p => p.userId.toString() === userId.toString()
    );
    if (playerIndex === -1) {
      return res.status(403).json({
        success: false,
        message: 'You are not part of this tournament'
      });
    }

    // Update score
    tournament.players[playerIndex].score = score;
    tournament.status = 'playing';

    // Check if all players have submitted scores
    const allScoresSubmitted = tournament.players.every(p => p.score > 0);
    
    if (allScoresSubmitted) {
      // Sort players by score (descending)
      tournament.players.sort((a, b) => b.score - a.score);
      
      // Assign ranks and rewards
      tournament.players.forEach((player, index) => {
        player.rank = index + 1;
        player.isWinner = index === 0;
        
        if (index === 0) player.reward = tournament.prizePool.first;
        else if (index === 1) player.reward = tournament.prizePool.second;
        else if (index === 2) player.reward = tournament.prizePool.third;
        else if (index === 3) player.reward = tournament.prizePool.fourth;
      });

      tournament.status = 'completed';
      tournament.endTime = new Date();

      // Distribute rewards
      for (const player of tournament.players) {
        if (player.reward > 0) {
          const user = await User.findById(player.userId);
          const balanceBefore = user.diamonds;
          user.diamonds += player.reward;
          
          if (player.isWinner) {
            user.totalWins += 1;
            // Award league points
            user.leaguePoints += 10;
          }
          user.totalMatches += 1;
          await user.save();

          // Create transaction
          await Transaction.create({
            userId: player.userId,
            type: 'earn',
            amount: player.reward,
            currency: 'diamonds',
            reason: `Tournament rank ${player.rank}`,
            tournamentId: tournament._id,
            balanceBefore,
            balanceAfter: user.diamonds
          });

          // Create reward record
          await Reward.create({
            userId: player.userId,
            type: 'tournament',
            amount: player.reward,
            currency: 'diamonds',
            reason: `Tournament rank ${player.rank}`,
            rank: player.rank,
            tournamentId: tournament._id,
            isClaimed: true,
            claimedAt: new Date()
          });
        }
      }

      // Create match record
      await Match.create({
        gameId: tournament.gameId,
        tournamentId: tournament._id,
        players: tournament.players.map(p => ({
          userId: p.userId,
          score: p.score,
          isWinner: p.isWinner
        })),
        winnerId: tournament.players[0].userId,
        stake: tournament.stake,
        reward: tournament.players[0].reward,
        type: 'tournament',
        status: 'completed',
        timePlayed: tournament.endTime
      });
    }

    await tournament.save();

    res.status(200).json({
      success: true,
      data: tournament
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Get tournament results
export const getTournamentResults = async (req, res) => {
  try {
    const { id } = req.params;

    const tournament = await Tournament.findById(id)
      .populate('gameId')
      .populate('players.userId', 'username avatar')
      .sort({ 'players.rank': 1 });

    if (!tournament) {
      return res.status(404).json({
        success: false,
        message: 'Tournament not found'
      });
    }

    res.status(200).json({
      success: true,
      data: tournament
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get available tournaments
export const getAvailableTournaments = async (req, res) => {
  try {
    const { gameId, type } = req.query;

    const query = {
      status: { $in: ['waiting', 'matchmaking'] }
    };

    if (gameId) query.gameId = gameId;
    if (type) query.type = type;

    const tournaments = await Tournament.find(query)
      .populate('gameId', 'name icon')
      .populate('players.userId', 'username avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tournaments.length,
      data: tournaments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


