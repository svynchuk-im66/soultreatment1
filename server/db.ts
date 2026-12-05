import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  googleId: { type: String, required: true, unique: true },
  email: String,
  name: String,
});

const resultSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    methodId: { type: String, required: true },
    answers: { type: Object, required: true },
    summary: String,
    portrait: String,
    aiReview: { type: String, default: '' },
  },
  { timestamps: true },
);

// Один користувач — один (останній) результат на кожну методику
resultSchema.index({ userId: 1, methodId: 1 }, { unique: true });

const methodSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  // Порожньо для стандартних тестів
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isPublic: { type: Boolean, default: false },
  order: Number,
  title: { type: String, required: true },
  description: String,
  scoring: { type: String, enum: ['sum', 'styles'], required: true },
  questions: [Object],
  ranges: { type: [Object], default: undefined },
  maxPerStyle: Number,
  styles: { type: [Object], default: undefined },
});

export const Method = mongoose.model('Method', methodSchema);
export const User = mongoose.model('User', userSchema);
export const Result = mongoose.model('Result', resultSchema);
