const router = require('express').Router();
const ctrl = require('../controllers/reports.controller');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/rbac.middleware');
const { reportLimiter, anonymousLimiter } = require('../middleware/rateLimit.middleware');
const { uploadFiles } = require('../middleware/upload.middleware');
const { validate } = require('../middleware/validate.middleware');
const { reportValidation, paginationValidation } = require('../utils/validators');

// Public / optional-auth
router.get('/', optionalAuth, paginationValidation, validate, ctrl.getAll);
router.get('/nearby', ctrl.getNearby);
router.get('/reference/:code', ctrl.getByReference);
router.get('/track/:token', ctrl.trackAnonymous);

// Authenticated
router.get('/my', authenticate, ctrl.getMyReports);
router.get('/:id', optionalAuth, ctrl.getById);
router.get('/:id/timeline', optionalAuth, ctrl.getTimeline);

// Submit report (auth or anonymous)
router.post('/', optionalAuth, reportLimiter, uploadFiles, reportValidation, validate, ctrl.create);
router.post('/anonymous', anonymousLimiter, uploadFiles, reportValidation, validate, ctrl.create);

// Officer+ actions
router.put('/:id', authenticate, authorize('officer', 'analyst', 'admin', 'super_admin'), ctrl.update);
router.put('/:id/status', authenticate, authorize('officer', 'analyst', 'admin', 'super_admin'), ctrl.updateStatus);
router.put('/:id/assign', authenticate, authorize('admin', 'super_admin'), ctrl.assignOfficer);
router.put('/:id/escalate', authenticate, authorize('officer', 'analyst', 'admin', 'super_admin'), ctrl.escalate);

// Upvote
router.post('/:id/upvote', authenticate, ctrl.upvote);

module.exports = router;
