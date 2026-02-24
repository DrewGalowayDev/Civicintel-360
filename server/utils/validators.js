const { body, param, query: queryValidator } = require('express-validator');

const registerValidation = [
  body('full_name').trim().isLength({ min: 2, max: 150 }).withMessage('Name must be 2-150 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password must include uppercase, lowercase, and number'),
  body('phone').optional().isMobilePhone('any').withMessage('Valid phone number required'),
  body('county_id').optional().isInt({ min: 1, max: 47 }).withMessage('Valid county ID required'),
];

const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
];

const reportValidation = [
  body('title').trim().isLength({ min: 5, max: 300 }).withMessage('Title must be 5-300 characters'),
  body('description').trim().isLength({ min: 20 }).withMessage('Description must be at least 20 characters'),
  body('category').isIn([
    'roads_infrastructure','water_sanitation','health_services','education','electricity',
    'security_crime','corruption','land_disputes','environment','public_transport',
    'social_services','governance_maladministration','other'
  ]).withMessage('Valid category required'),
  body('severity').isIn(['low','medium','high','critical']).withMessage('Valid severity required'),
  body('county_id').isInt({ min: 1, max: 47 }).withMessage('Valid county required'),
  body('lat').optional().isDecimal().withMessage('Valid latitude required'),
  body('lng').optional().isDecimal().withMessage('Valid longitude required'),
];

const alertValidation = [
  body('title').trim().isLength({ min: 5, max: 300 }).withMessage('Title required'),
  body('description').trim().isLength({ min: 10 }).withMessage('Description required'),
  body('alert_type').isIn([
    'conflict','election_violence','terrorism','civil_unrest','crime_surge',
    'disaster','public_health_emergency','infrastructure_sabotage','border_incident','other'
  ]).withMessage('Valid alert type required'),
  body('threat_level').isIn(['green','yellow','orange','red']).withMessage('Valid threat level required'),
  body('county_id').optional().isInt({ min: 1, max: 47 }),
];

const paginationValidation = [
  queryValidator('page').optional().isInt({ min: 1 }).toInt(),
  queryValidator('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
];

module.exports = {
  registerValidation,
  loginValidation,
  reportValidation,
  alertValidation,
  paginationValidation,
};
