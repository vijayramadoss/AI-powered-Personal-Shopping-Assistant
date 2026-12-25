import mongoose from 'mongoose';

// A short piece of a product document, with its embedding.
const chunkSchema = new mongoose.Schema(
  {
    // A stable name, so indexing again updates instead of duplicating.
    key: { type: String, required: true, unique: true },
    // Who it applies to: a product slug, "category:laptops" or "store".
    scope: { type: String, required: true },
    title: { type: String, required: true },
    text: { type: String, required: true },
    embedding: { type: [Number], required: true },
    // Tells whether the text or embedding model changed since last time.
    hash: { type: String, required: true },
  },
  { timestamps: true }
);

export const DocumentChunk = mongoose.model('DocumentChunk', chunkSchema);
