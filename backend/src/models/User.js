// src/models/User.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Nome é obrigatório'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'E-mail é obrigatório'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'E-mail inválido'],
    },
    password: {
      type: String,
      required: function () {
        return !this.googleId && !this.facebookId; // Obrigatório só para login por e-mail
      },
      minlength: [6, 'Senha deve ter no mínimo 6 caracteres'],
      select: false,
    },
    googleId: { type: String, sparse: true, unique: true },
    facebookId: { type: String, sparse: true, unique: true },
    role: {
      type: String,
      enum: ['user', 'store_owner', 'delivery_person', 'admin'],
      default: 'user',
    },
    address: {
      street: String,
      number: String,
      neighborhood: String,
      city: { type: String, default: 'Ciudad del Este' },
      country: { type: String, default: 'Paraguai' },
      location: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], default: [0, 0] }, // [longitude, latitude]
      },
    },
    phone: {
      type: String,
      trim: true,
    },
    /** Token para reset de senha (uso único, expira em 1h). */
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    /** Hash do refresh token (para renovar sessão sem senha). */
    refreshTokenHash: { type: String, select: false },
    refreshTokenExpires: { type: Date, select: false },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Hash da senha antes de salvar (só se existir e tiver sido alterada)
userSchema.pre('save', async function () {
  if (!this.password || !this.isModified('password')) return;
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  } catch (error) {
    throw error;
  }
});

// Método para comparar senha (usuários OAuth podem não ter senha)
userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

export default User;