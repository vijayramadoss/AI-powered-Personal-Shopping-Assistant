import mongoose from 'mongoose';

// What a customer likes, as they entered it. One document per customer.
const preferenceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    brands: [String],
    categories: [String], // category slugs
    budgetMin: { type: Number, min: 0, default: null },
    budgetMax: { type: Number, min: 0, default: null },
    priorities: [String], // keys of PRIORITIES: the specs that matter
    interests: [String], // usage tags: study, gaming and so on
  },
  { timestamps: true }
);

export const Preference = mongoose.model('Preference', preferenceSchema);
