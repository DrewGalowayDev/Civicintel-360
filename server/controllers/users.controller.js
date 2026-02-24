/**
 * Users Controller — admin user management
 */

const User = require('../models/User.model');
const { success, created, notFound, error } = require('../utils/response');

exports.getAll = async (req, res, next) => {
  try {
    const filters = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 20,
      role: req.query.role,
      county_id: req.query.county_id,
      search: req.query.search,
    };
    const result = await User.findAll(filters);
    // Strip sensitive fields
    const users = result.data.map(({ password_hash, refresh_token, refresh_token_expires, ...u }) => u);
    success(res, users, 'Users retrieved', result.pagination);
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return notFound(res, 'User not found');
    const { password_hash, refresh_token, refresh_token_expires, ...safeUser } = user;
    success(res, safeUser);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const { email } = req.body;
    const existing = await User.findByEmail(email);
    if (existing) return error(res, 'Email already registered', 409);

    const result = await User.create(req.body);
    const user = await User.findById(result.id);
    const { password_hash, refresh_token, refresh_token_expires, ...safeUser } = user;
    created(res, safeUser, 'User created');
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    // Prevent role escalation by non-super-admins
    if (req.body.role && req.body.role === 'super_admin' && req.user.role !== 'super_admin') {
      return error(res, 'Only super admins can assign super_admin role', 403);
    }

    const user = await User.update(req.params.id, req.body);
    if (!user) return notFound(res, 'User not found');
    const { password_hash, refresh_token, refresh_token_expires, ...safeUser } = user;
    success(res, safeUser, 'User updated');
  } catch (err) { next(err); }
};

exports.toggleActive = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return notFound(res, 'User not found');

    // Prevent deactivating super_admin
    if (user.role === 'super_admin' && req.user.role !== 'super_admin') {
      return error(res, 'Cannot deactivate super admin', 403);
    }

    await User.update(req.params.id, { is_active: !user.is_active });
    success(res, { is_active: !user.is_active }, `User ${user.is_active ? 'deactivated' : 'activated'}`);
  } catch (err) { next(err); }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const bcrypt = require('bcryptjs');
    const tempPassword = 'CivicIntel2024!';
    const hash = await bcrypt.hash(tempPassword, 12);
    await User.update(req.params.id, { password_hash: hash });
    success(res, { temporary_password: tempPassword }, 'Password reset');
  } catch (err) { next(err); }
};
