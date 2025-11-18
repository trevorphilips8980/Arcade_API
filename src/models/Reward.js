import mongoose from 'mongoose';

const RewardSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['tournament', 'league', 'daily', 'achievement', 'referral'],
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    enum: ['diamonds', 'cash'],
    required: true
  },
  reason: {
    type: String,
    required: true
  },
  rank: {
    type: Number
  },
  tournamentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tournament'
  },
  leagueId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'League'
  },
  isClaimed: {
    type: Boolean,
    default: false
  },
  claimedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes
RewardSchema.index({ userId: 1, isClaimed: 1 });
RewardSchema.index({ type: 1, createdAt: -1 });

const Reward = mongoose.model('Reward', RewardSchema);

export default Reward;


