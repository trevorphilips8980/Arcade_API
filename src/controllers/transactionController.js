import Transaction from '../models/Transaction.js';
import User from '../models/User.js';

// Get user transactions
export const getUserTransactions = async (req, res) => {
  try {
    const userId = req.user._id;
    const { type, currency, limit = 50, page = 1 } = req.query;

    const query = { userId };
    if (type) query.type = type;
    if (currency) query.currency = currency;

    const transactions = await Transaction.find(query)
      .populate('matchId', 'gameId')
      .populate('tournamentId', 'gameId')
      .populate('leagueId', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Transaction.countDocuments(query);

    res.status(200).json({
      success: true,
      data: transactions,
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

// Get transaction summary
export const getTransactionSummary = async (req, res) => {
  try {
    const userId = req.user._id;

    const summary = await Transaction.aggregate([
      { $match: { userId: userId } },
      {
        $group: {
          _id: { type: '$type', currency: '$currency' },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: summary
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


