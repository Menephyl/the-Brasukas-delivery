import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  priceAtAdd: {  // Preço no momento da adição (para evitar mudanças futuras)
    type: Number,
    required: true,
  },
});

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true, // Um carrinho por usuário
    },
    items: [cartItemSchema],
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Atualiza o updatedAt sempre que itens mudam
cartSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
});

const Cart = mongoose.model('Cart', cartSchema);

export default Cart;