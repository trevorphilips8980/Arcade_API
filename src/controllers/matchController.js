import Match from '../models/Match.js';
import Game from '../models/Game.js';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';

// Create 1v1 match
export const createMatch = async (req, res) => {
  try {
    const { gameId, opponentId, stake } = req.body;
    const userId = req.user._id;

    const game = await Game.findById(gameId);
    if (!game) {
      return res.status(404).json({
        success: false,
        message: 'Game not found'
      });
    }

    // Check diamonds if stake required
    if (stake > 0) {
      const user = await User.findById(userId);
      if (user.diamonds < stake) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient diamonds'
        });
      }

      // Deduct diamonds
      const balanceBefore = user.diamonds;
      user.diamonds -= stake;
      await user.save();

      await Transaction.create({
        userId,
        type: 'spend',
        amount: stake,
        currency: 'diamonds',
        reason: '1v1 match entry',
        balanceBefore,
        balanceAfter: user.diamonds
      });
    }

    const match = await Match.create({
      gameId,
      players: [
        { userId, score: 0 },
        { userId: opponentId, score: 0 }
      ],
      stake,
      type: '1v1',
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      data: match
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Submit match score
export const submitMatchScore = async (req, res) => {
  try {
    const { matchId } = req.params;
    const { score } = req.body;
    const userId = req.user._id;

    const match = await Match.findById(matchId);
    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found'
      });
    }

    const playerIndex = match.players.findIndex(
      p => p.userId.toString() === userId.toString()
    );
    if (playerIndex === -1) {
      return res.status(403).json({
        success: false,
        message: 'You are not part of this match'
      });
    }

    match.players[playerIndex].score = score;
    match.status = 'in-progress';

    // Check if both players submitted
    const bothScoresSubmitted = match.players.every(p => p.score > 0);
    
    if (bothScoresSubmitted) {
      // Determine winner
      const winner = match.players[0].score > match.players[1].score 
        ? match.players[0] 
        : match.players[1];
      
      match.players.forEach(p => {
        p.isWinner = p.userId.toString() === winner.userId.toString();
      });

      match.winnerId = winner.userId;
      match.reward = match.stake * 2; // Winner gets both stakes
      match.status = 'completed';
      match.timePlayed = new Date();

      // Award reward to winner
      const winnerUser = await User.findById(winner.userId);
      const balanceBefore = winnerUser.diamonds;
      winnerUser.diamonds += match.reward;
      winnerUser.totalWins += 1;
      winnerUser.totalMatches += 1;
      await winnerUser.save();

      await Transaction.create({
        userId: winner.userId,
        type: 'earn',
        amount: match.reward,
        currency: 'diamonds',
        reason: '1v1 match win',
        matchId: match._id,
        balanceBefore,
        balanceAfter: winnerUser.diamonds
      });

      // Update loser stats
      const loserId = match.players.find(
        p => p.userId.toString() !== winner.userId.toString()
      ).userId;
      const loserUser = await User.findById(loserId);
      loserUser.totalMatches += 1;
      await loserUser.save();
    }

    await match.save();

    res.status(200).json({
      success: true,
      data: match
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Get match history
export const getMatchHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    const { limit = 20, page = 1 } = req.query;

    const matches = await Match.find({
      'players.userId': userId
    })
      .populate('gameId', 'name icon')
      .populate('players.userId', 'username avatar')
      .populate('winnerId', 'username')
      .sort({ timePlayed: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Match.countDocuments({
      'players.userId': userId
    });

    res.status(200).json({
      success: true,
      data: matches,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


