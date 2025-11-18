import mongoose from 'mongoose';

const GameSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  icon: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  minStake: {
    type: Number,
    default: 1
  },
  maxStake: {
    type: Number,
    default: 100
  },
  multiplier: {
    type: Number,
    default: 6 
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

const Game = mongoose.model('Game', GameSchema);

export default Game;


