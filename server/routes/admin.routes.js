const router = require('express').Router();
const ctrl = require('../controllers/admin.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { adminOnly, superAdminOnly } = require('../middleware/rbac.middleware');

router.use(authenticate);

// Notifications (any authenticated user)
router.get('/notifications', ctrl.getNotifications);
router.get('/notifications/unread-count', ctrl.getUnreadCount);
router.put('/notifications/read-all', ctrl.markAllNotificationsRead);
router.put('/notifications/:id/read', ctrl.markNotificationRead);

// Admin only
router.get('/system-stats', adminOnly(), ctrl.getSystemStats);
router.get('/audit-logs', adminOnly(), ctrl.getAuditLogs);
router.get('/audit-summary', adminOnly(), ctrl.getAuditSummary);
router.get('/settings', adminOnly(), ctrl.getSystemSettings);
router.put('/settings', superAdminOnly(), ctrl.updateSetting);

module.exports = router;
