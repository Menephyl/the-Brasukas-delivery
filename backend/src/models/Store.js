import mongoose from 'mongoose';

const storeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Nome da loja é obrigatório'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: String,
      enum: ['Restaurantes', 'Mercados', 'Padaria', 'Bebidas', 'Farmácia', 'Outros'],
      required: true,
    },
    image: {
      type: String, // URL da imagem (ex: Cloudinary ou local)
      default: 'https://via.placeholder.com/400x300?text=Loja',
    },
    coverImage: {
      type: String,
      default: 'https://via.placeholder.com/1200x400?text=Capa+da+Loja',
    },
    address: {
      street: String,
      number: String,
      neighborhood: String,
      city: { type: String, default: 'Ciudad del Este' },
      country: { type: String, default: 'Paraguai' },
      location: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], index: '2dsphere' }, // Para buscas por proximidade
      },
    },
    phone: String,
    /** E-mail de contato da loja (opcional). Usado na tela de configurações. */
    email: { type: String, trim: true },
    /** RUC / CNPJ (opcional). */
    ruc: { type: String, trim: true },
    /** Taxa de entrega em reais. Default 0. */
    deliveryFee: { type: Number, default: 0, min: 0 },
    /** Pedido mínimo em reais. Default 0. */
    minOrder: { type: Number, default: 0, min: 0 },
    /** Tempo estimado de entrega mínimo (minutos). Default 30. */
    estimatedDeliveryMin: { type: Number, default: 30, min: 0 },
    /** Tempo estimado de entrega máximo (minutos). Default 50. */
    estimatedDeliveryMax: { type: Number, default: 50, min: 0 },
    /**
     * Horários de funcionamento por dia (seg..dom).
     * Formato: { seg: { open: Boolean, start: 'HH:MM', end: 'HH:MM' }, ... }
     * Opcional; aceita Mixed para compatibilidade com o front.
     */
    openingHours: { type: mongoose.Schema.Types.Mixed },
    isOpen: {
      type: Boolean,
      default: true,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    commissionRate: {
      type: Number,
      default: 0, // % da plataforma sobre pedidos
    },

    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },

    plan: {
      type: String,
      enum: ['free', 'pro', 'enterprise'],
      default: 'free',
    },

    totalSales: {
      type: Number,
      default: 0,
    },

    totalOrders: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Índices para performance: filtro por categoria, ordenação e busca por dono
storeSchema.index({ category: 1 });
storeSchema.index({ createdAt: -1 });
storeSchema.index({ owner: 1 });

storeSchema.pre('save', function () {
  if (!this.slug && this.name) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
});

const Store = mongoose.model('Store', storeSchema);

export default Store;
