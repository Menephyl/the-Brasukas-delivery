import mongoose from 'mongoose';

const cashRegisterSessionSchema = new mongoose.Schema(
  {
    store: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Store',
      required: true,
    },
    openedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    closedAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open',
    },
    ordersCount: {
      type: Number,
      default: 0,
    },
    totalSales: {
      type: Number,
      default: 0,
    },
    orders: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
      },
    ],
  },
  { timestamps: true }
);

cashRegisterSessionSchema.index({ store: 1, status: 1 });
cashRegisterSessionSchema.index({ store: 1, closedAt: -1 });

const CashRegisterSession = mongoose.model('CashRegisterSession', cashRegisterSessionSchema);

export default CashRegisterSession;
