/**
 * Auth Controller — register, login, refresh, logout, password reset
 */

const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User.model');
const AuditLog = require('../models/AuditLog.model');
const { success, created, error, unauthorized, validationError } = require('../utils/response');
const logger = require('../utils/logger');

const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { id: user.id, uuid: user.uuid, role: user.role, county_id: user.county_id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
  );
  const refreshToken = jwt.sign(
    { id: user.id, uuid: user.uuid },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );
  return { accessToken, refreshToken };
};

exports.register = async (req, res, next) => {
  try {
    const { email, password, full_name, phone, national_id, county_id } = req.body;

    const existing = await User.findByEmail(email);
    if (existing) return validationError(res, 'Email already registered');

    const result = await User.create({
      email, password, full_name, phone,
      national_id: national_id || null,
      county_id: county_id || null,
      role: 'citizen',
    });

    const user = await User.findById(result.id);
    const tokens = generateTokens(user);

    // Store refresh token
    const refreshExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await User.setRefreshToken(user.id, tokens.refreshToken, refreshExpiry);
    await User.updateLoginInfo(user.id, req.ip);

    await AuditLog.create({
      user_id: user.id, action: 'register', entity_type: 'user',
      entity_id: user.id, ip_address: req.ip,
    });

    const { password_hash, refresh_token, refresh_token_expires, ...safeUser } = user;

    created(res, { user: safeUser, ...tokens }, 'Registration successful');
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findByEmail(email);
    if (!user) return unauthorized(res, 'Invalid email or password');

    if (!user.is_active) return unauthorized(res, 'Account is deactivated. Contact support.');

    const valid = await User.verifyPassword(password, user.password_hash);
    if (!valid) return unauthorized(res, 'Invalid email or password');

    const tokens = generateTokens(user);
    const refreshExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await User.setRefreshToken(user.id, tokens.refreshToken, refreshExpiry);
    await User.updateLoginInfo(user.id, req.ip);

    await AuditLog.create({
      user_id: user.id, action: 'login', entity_type: 'user',
      entity_id: user.id, ip_address: req.ip,
    });

    const { password_hash, refresh_token, refresh_token_expires, ...safeUser } = user;

    success(res, { user: safeUser, ...tokens }, 'Login successful');
  } catch (err) {
    next(err);
  }
};

exports.refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return unauthorized(res, 'Refresh token required');

    let payload;
    try {
      payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch {
      return unauthorized(res, 'Invalid or expired refresh token');
    }

    const user = await User.findById(payload.id);
    if (!user || user.refresh_token !== refreshToken) {
      return unauthorized(res, 'Invalid refresh token');
    }
    if (new Date(user.refresh_token_expires) < new Date()) {
      return unauthorized(res, 'Refresh token expired');
    }

    const tokens = generateTokens(user);
    const refreshExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await User.setRefreshToken(user.id, tokens.refreshToken, refreshExpiry);

    success(res, tokens, 'Token refreshed');
  } catch (err) {
    next(err);
  }
};

exports.logout = async (req, res, next) => {
  try {
    if (req.user) {
      await User.setRefreshToken(req.user.id, null, null);
      await AuditLog.create({
        user_id: req.user.id, action: 'logout', entity_type: 'user',
        entity_id: req.user.id, ip_address: req.ip,
      });
    }
    success(res, null, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
};

exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return error(res, 'User not found', 404);
    const { password_hash, refresh_token, refresh_token_expires, ...safeUser } = user;
    success(res, safeUser);
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { full_name, phone, avatar_url, county_id } = req.body;
    await User.update(req.user.id, { full_name, phone, avatar_url, county_id });
    const user = await User.findById(req.user.id);
    const { password_hash, refresh_token, refresh_token_expires, ...safeUser } = user;
    success(res, safeUser, 'Profile updated');
  } catch (err) {
    next(err);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { current_password, new_password } = req.body;
    const user = await User.findById(req.user.id);

    const valid = await User.verifyPassword(current_password, user.password_hash);
    if (!valid) return validationError(res, 'Current password is incorrect');

    const bcrypt = require('bcryptjs');
    const hash = await bcrypt.hash(new_password, 12);
    await User.update(req.user.id, { password_hash: hash });

    success(res, null, 'Password changed successfully');
  } catch (err) {
    next(err);
  }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findByEmail(email);

    // Always respond success to prevent email enumeration
    if (!user) return success(res, null, 'If the email exists, a reset link has been sent');

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await User.update(user.id, {
      reset_token: resetToken,
      reset_token_expires: resetExpiry,
    });

    // In production, send email with reset link
    logger.info('Password reset requested', { userId: user.id, token: resetToken });

    success(res, null, 'If the email exists, a reset link has been sent');
  } catch (err) {
    next(err);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { token, new_password } = req.body;

    const { query } = require('../config/database');
    const [user] = await query(
      'SELECT id FROM users WHERE reset_token = ? AND reset_token_expires > NOW()',
      [token]
    );

    if (!user) return validationError(res, 'Invalid or expired reset token');

    const bcrypt = require('bcryptjs');
    const hash = await bcrypt.hash(new_password, 12);
    await User.update(user.id, {
      password_hash: hash,
      reset_token: null,
      reset_token_expires: null,
    });

    success(res, null, 'Password reset successful');
  } catch (err) {
    next(err);
  }
};
