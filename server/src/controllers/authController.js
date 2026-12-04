import User from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import ApiError from '../utils/ApiError.js';

export async function register(req, res) {
  const { name, email, password, preferences } = req.body;
  if (await User.exists({ email })) {
    throw new ApiError(409, 'An account with this email already exists', { email: 'Email is already registered' });
  }
  const user = await User.create({ name, email, password, preferences });
  res.status(201).json({ token: signToken(user._id), user });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Incorrect email or password');
  }
  res.json({ token: signToken(user._id), user });
}

export async function me(req, res) {
  res.json({ user: req.user });
}

export async function updateProfile(req, res) {
  const { name, preferences } = req.body;
  if (name) req.user.name = name;
  if (preferences) {
    const current = req.user.preferences?.toObject?.() || {};
    req.user.preferences = { ...current, ...preferences };
  }
  await req.user.save();
  res.json({ user: req.user });
}

export async function changePassword(req, res) {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(req.body.currentPassword))) {
    throw new ApiError(400, 'Current password is incorrect', { currentPassword: 'Current password is incorrect' });
  }
  user.password = req.body.newPassword;
  await user.save();
  res.json({ message: 'Password updated' });
}
