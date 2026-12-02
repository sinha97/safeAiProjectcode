const express = require('express');
const { health, listUsage } = require('../controllers/usageController');

const router = express.Router();
router.get('/health', health);
router.get('/usage', listUsage);

module.exports = router;
