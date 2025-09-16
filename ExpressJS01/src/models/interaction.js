const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const interactionSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'user', required: true },
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  isFavorite: { type: Boolean, default: false },
  viewedAt: { type: Date },
  isPurchased: { type: Boolean, default: false },
  commented: { type: Boolean, default: false }
}, { timestamps: true });

interactionSchema.index({ userId: 1, productId: 1 }, { unique: true });

const Interaction = mongoose.model('Interaction', interactionSchema);

module.exports = Interaction;