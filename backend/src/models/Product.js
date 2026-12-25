import mongoose from 'mongoose';
import { findSpecErrors } from '../config/specs.js';
import { Category } from './Category.js';

const wholeNumber = {
  validator: Number.isInteger,
  message: '{PATH} must be a whole number',
};

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    brand: { type: String, required: true, trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    price: { type: Number, required: true, min: 1, validate: wholeNumber }, // rupees
    // The printed maximum retail price, only when the shop has really set one.
    // A discount is shown only if this is higher than the selling price.
    mrp: { type: Number, default: null },
    stock: { type: Number, required: true, min: 0, validate: wholeNumber },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    ratingCount: { type: Number, min: 0, default: 0, validate: wholeNumber },
    description: { type: String, required: true, maxlength: 2000 },
    image: { type: String, required: true },
    // What the product is good for. Ranking uses this in Feature 5.
    usageTags: [{ type: String, lowercase: true, trim: true }],
    // Allowed keys depend on the category: see config/specs.js.
    specs: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, minimize: false }
);

productSchema.index({ category: 1, price: 1 });
productSchema.index({ category: 1, rating: -1 });

productSchema.pre('validate', async function () {
  if (this.mrp != null && (!Number.isInteger(this.mrp) || this.mrp < this.price)) {
    this.invalidate('mrp', 'MRP must be a whole number and not below the selling price');
  }
  const category = await Category.findById(this.category);
  if (!category) {
    this.invalidate('category', 'Category does not exist');
    return;
  }
  const errors = findSpecErrors(category.slug, this.specs);
  if (errors.length) this.invalidate('specs', errors.join('; '));
});

export const Product = mongoose.model('Product', productSchema);
