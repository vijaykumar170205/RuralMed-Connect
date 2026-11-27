const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  createSearchTask,
  getMySearchTasks,
  updateSearchProgress,
} = require('../controllers/availabilitySearchController');

router.use(protect);

router.route('/')
  .post(createSearchTask)
  .get(getMySearchTasks);

router.route('/:id/progress')
  .put(updateSearchProgress);

router.route('/:id/status')
  .put(updateSearchProgress);

module.exports = router;
