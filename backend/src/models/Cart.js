import mongoose from 'mongoose';

export const MAX_PER_ITEM = 10;

const cartItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true, min: 1, max: MAX_PER_ITEM },
  },
  { _id: false }
);

// No prices here on purpose: totals always come from the current product price.
const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: [cartItemSchema],
  },
  // If two requests change the same cart at once, the second save is refused
  // instead of silently undoing the first.
  { timestamps: true, optimisticConcurrency: true }
);

export const Cart = mongoose.model('Cart', cartSchema);
