import mongoose from 'mongoose';

const TournamentSchema = new mongoose.Schema({
  gameId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Game',
    required: true
  },
  type: {
    type: String,
    enum: ['free', 'diamond'],
    required: true
  },
  stake: {
    type: Number,
    default: 0 // Diamonds required for entry
  },
  prizePool: {
    first: { type: Number, default: 0 },
    second: { type: Number, default: 0 },
    third: { type: Number, default: 0 },
    fourth: { type: Number, default: 0 }
  },
  players: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    score: {
      type: Number,
      default: 0
    },
    isWinner: {
      type: Boolean,
      default: false
    },
    rank: {
      type: Number,
      default: 0
    },
    reward: {
      type: Number,
      default: 0
    }
  }],
  status: {
    type: String,
    enum: ['waiting', 'matchmaking', 'playing', 'completed', 'cancelled'],
    default: 'waiting'
  },
  maxPlayers: {
    type: Number,
    default: 4
  },
  currentPlayers: {
    type: Number,
    default: 0
  },
  startTime: {
    type: Date
  },
  endTime: {
    type: Date
  },
  matchmakingTime: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes
TournamentSchema.index({ gameId: 1, status: 1 });
TournamentSchema.index({ status: 1, createdAt: -1 });

const Tournament = mongoose.model('Tournament', TournamentSchema);

export default Tournament;


