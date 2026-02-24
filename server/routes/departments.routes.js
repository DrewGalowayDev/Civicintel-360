const router = require('express').Router();
const ctrl = require('../controllers/departments.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/rbac.middleware');

router.get('/', ctrl.getAll);
router.get('/metrics', authenticate, ctrl.getWithMetrics);
router.get('/:id', ctrl.getById);
router.put('/:id', authenticate, authorize('admin', 'super_admin'), ctrl.update);

module.exports = router;
