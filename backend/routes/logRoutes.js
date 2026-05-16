const express = require('express');
const router = express.Router();
const { toggleLog, getLogs, getTodaySummary } = require('../controllers/logController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/toggle', toggleLog);
router.get('/', getLogs);
router.get('/today', getTodaySummary);

module.exports = router;
