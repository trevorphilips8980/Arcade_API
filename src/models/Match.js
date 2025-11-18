import mongoose from 'mongoose';

const MatchSchema = new mongoose.Schema({
  gameId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Game',
    required: true
  },
  tournamentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tournament'
  },
  players: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    score: {
      type: Number,
      default: 0
    },
    isWinner: {
      type: Boolean,
      default: false
    }
  }],
  winnerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  stake: {
    type: Number,
    default: 0
  },
  reward: {
    type: Number,
    default: 0
  },
  type: {
    type: String,
    enum: ['tournament', '1v1', 'practice'],
    default: '1v1'
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  timePlayed: {
    type: Date,
    default: Date.now
  },
  duration: {
    type: Number, // in seconds
    default: 0
  }
}, {
  timestamps: true
});

// Indexes
MatchSchema.index({ winnerId: 1 });
MatchSchema.index({ 'players.userId': 1 });
MatchSchema.index({ tournamentId: 1 });
MatchSchema.index({ timePlayed: -1 });

const Match = mongoose.model('Match', MatchSchema);

export default Match;


