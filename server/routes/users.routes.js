const router = require('express').Router();
const ctrl = require('../controllers/users.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize, adminOnly } = require('../middleware/rbac.middleware');

router.use(authenticate, adminOnly());

router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getById);
router.post('/', ctrl.create);
router.put('/:id', ctrl.update);
router.put('/:id/toggle-active', ctrl.toggleActive);
router.put('/:id/reset-password', ctrl.resetPassword);

module.exports = router;
