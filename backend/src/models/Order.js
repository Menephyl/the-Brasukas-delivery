import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  name: String, // snapshot do nome do produto
  image: String, // snapshot da imagem
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  price: {
    type: Number,
    required: true,
  },
});

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    store: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Store',
      required: true,
    },
    storeImage: {
      type: String,
    },
    items: [orderItemSchema],
    subtotal: {
      type: Number,
      required: true,
    },
    deliveryFee: {
      type: Number,
      default: 5.0, // valor fixo por enquanto
    },
    total: {
      type: Number,
      required: true,
    },
    deliveryAddress: {
      street: String,
      number: String,
      neighborhood: String,
      city: String,
      country: String,
      reference: String,
      location: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: [Number],
      },
    },
    status: {
      type: String,
      enum: ['pending', 'preparing', 'delivering', 'delivered', 'cancelled'],
      default: 'pending',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending',
    },
    pixTransactionId: { type: String, default: null },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    storeNotes: { type: String, default: '' },
    estimatedMinutes: { type: Number, default: null },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

// Índice para listagem por usuário (GET /orders)
orderSchema.index({ user: 1, createdAt: -1 });

// Virtual para número de pedido amigável (8 chars, maiúsculo)
orderSchema.virtual('displayId').get(function () {
  return this._id ? this._id.toString().slice(-8).toUpperCase() : null;
});
orderSchema.set('toJSON', { virtuals: true });
orderSchema.set('toObject', { virtuals: true });

const Order = mongoose.model('Order', orderSchema);

export default Order;
