const router = require('express').Router();
const ctrl = require('../controllers/security.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/rbac.middleware');

// Public alerts
router.get('/public', ctrl.getPublicAlerts);
router.get('/conflict-map', ctrl.getConflictMap);

// Authenticated
router.get('/alerts', authenticate, authorize('security', 'admin', 'super_admin', 'officer'), ctrl.getAlerts);
router.get('/alerts/nearby', authenticate, ctrl.getNearbyAlerts);
router.get('/alerts/:id', authenticate, authorize('security', 'admin', 'super_admin'), ctrl.getAlertById);
router.post('/alerts', authenticate, authorize('security', 'admin', 'super_admin'), ctrl.createAlert);
router.put('/alerts/:id', authenticate, authorize('security', 'admin', 'super_admin'), ctrl.updateAlert);

// Rapid Response
router.get('/rapid-response', authenticate, authorize('security', 'admin', 'super_admin'), ctrl.getRapidResponses);
router.post('/rapid-response', authenticate, authorize('security', 'admin', 'super_admin'), ctrl.createRapidResponse);
router.put('/rapid-response/:id', authenticate, authorize('security', 'admin', 'super_admin'), ctrl.updateRapidResponse);

module.exports = router;
