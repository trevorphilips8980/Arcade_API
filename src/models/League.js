import mongoose from 'mongoose';

const LeagueSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    enum: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond']
  },
  seasonStart: {
    type: Date,
    required: true
  },
  seasonEnd: {
    type: Date,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  players: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    points: {
      type: Number,
      default: 0
    },
    rank: {
      type: Number,
      default: 0
    },
    rewardsClaimed: {
      type: Boolean,
      default: false
    },
    previousRank: {
      type: Number,
      default: 0
    }
  }],
  rewards: {
    first: { type: Number, default: 0 },
    second: { type: Number, default: 0 },
    third: { type: Number, default: 0 },
    top10: { type: Number, default: 0 },
    top50: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

LeagueSchema.index({ name: 1, isActive: 1 });
LeagueSchema.index({ seasonEnd: 1 });

const League = mongoose.model('League', LeagueSchema);

export default League;


