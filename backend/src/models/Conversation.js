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
    // Set on the message that asked the customer to confirm a cart change.
    actionId: String,
    cartLink: Boolean,
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const changeSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['add', 'update', 'remove'], required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true },
  },
  { _id: false }
);

// Cart changes the assistant proposed and the customer has not answered yet.
// One Confirm covers all of them.
const actionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    changes: [changeSchema],
    label: { type: String, required: true },
    createdAt: { type: Date, required: true },
  },
  { _id: false }
);

// One ongoing chat per customer.
const conversationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    messages: [messageSchema],
    pendingAction: actionSchema,
  },
  { timestamps: true }
);

export const Conversation = mongoose.model('Conversation', conversationSchema);
