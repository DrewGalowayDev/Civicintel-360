const router = require('express').Router();
const ctrl = require('../controllers/governance.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/rbac.middleware');

// Public
router.get('/counties', ctrl.getCounties);
router.get('/counties/comparison', ctrl.getCountyComparison);
router.get('/counties/:id', ctrl.getCountyDetail);

// Authenticated — governance data
router.get('/risk', authenticate, authorize('analyst', 'admin', 'super_admin', 'officer'), ctrl.getAllRiskIndices);
router.get('/risk/:id', authenticate, ctrl.getCountyRiskIndex);
router.get('/risk/:id/history', authenticate, ctrl.getRiskHistory);
router.get('/patterns/:id', authenticate, authorize('analyst', 'admin', 'super_admin'), ctrl.getCountyPatterns);
router.get('/summary/:id', authenticate, authorize('analyst', 'admin', 'super_admin'), ctrl.getCountySummary);
router.get('/departments/ranking', authenticate, ctrl.getDepartmentRanking);
router.get('/service-delivery', authenticate, ctrl.getServiceDelivery);

module.exports = router;
