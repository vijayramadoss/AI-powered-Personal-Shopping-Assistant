import mongoose from 'mongoose';

// Recommended products are stored as references, so a reopened chat shows
// today's price and stock.
const pickSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    reason: { type: String, default: '', maxlength: 500 },
    // The score at the time of the recommendation. Empty for plain alternatives.
    score: Number,
    factors: [{ _id: false, label: String, points: Number, max: Number }],
  },
  { _id: false }
);

const messageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant'], required: true },
    text: { type: String, required: true, maxlength: 2000 },
    // What the assistant understood and searched for, in words.
    searched: { type: String, default: '' },
    picks: [pickSchema],
    // Titles of the documents an answer came from.
    sources: [String],
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// One ongoing chat per customer.
const conversationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    messages: [messageSchema],
  },
  { timestamps: true }
);

export const Conversation = mongoose.model('Conversation', conversationSchema);
