const router = require('express').Router();
const ctrl = require('../controllers/analytics.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/rbac.middleware');

router.get('/dashboard', authenticate, ctrl.getDashboard);
router.get('/trends', authenticate, ctrl.getMonthlyTrends);
router.get('/categories', authenticate, ctrl.getCategoryBreakdown);
router.get('/heatmap', authenticate, ctrl.getHeatmapData);
router.get('/counties', authenticate, ctrl.getCountyComparison);
router.get('/budget', authenticate, ctrl.getBudgetOverview);
router.get('/alerts', authenticate, authorize('security', 'admin', 'super_admin'), ctrl.getAlertTrends);
router.get('/activity', authenticate, authorize('admin', 'super_admin'), ctrl.getUserActivity);
router.get('/top-reporters', authenticate, ctrl.getTopReporters);

module.exports = router;
