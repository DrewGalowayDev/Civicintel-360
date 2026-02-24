/**
 * Departments Controller
 */

const Department = require('../models/Department.model');
const { success, notFound } = require('../utils/response');

exports.getAll = async (req, res, next) => {
  try {
    const departments = await Department.findAll();
    success(res, departments);
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const dept = await Department.findById(req.params.id);
    if (!dept) return notFound(res, 'Department not found');
    success(res, dept);
  } catch (err) { next(err); }
};

exports.getWithMetrics = async (req, res, next) => {
  try {
    const departments = await Department.getWithMetrics();
    success(res, departments);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const dept = await Department.update(req.params.id, req.body);
    if (!dept) return notFound(res, 'Department not found');
    success(res, dept, 'Department updated');
  } catch (err) { next(err); }
};
