/**
 * Budget Controller
 */

const Budget = require('../models/Budget.model');
const { success, created, notFound } = require('../utils/response');

exports.getAll = async (req, res, next) => {
  try {
    const filters = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 20,
      county_id: req.query.county_id,
      department_id: req.query.department_id,
      status: req.query.status,
      category: req.query.category,
    };
    const result = await Budget.findAll(filters);
    success(res, result.data, 'Budget projects retrieved', result.pagination);
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const project = await Budget.findById(req.params.id);
    if (!project) return notFound(res, 'Budget project not found');
    success(res, project);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const data = { ...req.body, created_by: req.user.id };
    const project = await Budget.create(data);
    created(res, project, 'Budget project created');
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const project = await Budget.update(req.params.id, req.body);
    if (!project) return notFound(res, 'Budget project not found');
    success(res, project, 'Budget project updated');
  } catch (err) { next(err); }
};

exports.getOverview = async (req, res, next) => {
  try {
    const overview = await Budget.getOverview();
    success(res, overview);
  } catch (err) { next(err); }
};

exports.getCountyBudget = async (req, res, next) => {
  try {
    const data = await Budget.getCountyBudget(req.params.countyId);
    success(res, data);
  } catch (err) { next(err); }
};
