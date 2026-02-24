const router = require('express').Router();
const ctrl = require('../controllers/budget.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/rbac.middleware');

router.get('/', authenticate, ctrl.getAll);
router.get('/overview', authenticate, ctrl.getOverview);
router.get('/county/:countyId', authenticate, ctrl.getCountyBudget);
router.get('/:id', authenticate, ctrl.getById);
router.post('/', authenticate, authorize('admin', 'super_admin'), ctrl.create);
router.put('/:id', authenticate, authorize('admin', 'super_admin', 'officer'), ctrl.update);

module.exports = router;
