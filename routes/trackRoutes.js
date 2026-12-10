const express = require('express');
const router = express.Router();

const { addFoodTrack, myTrack, myTrackDate, getDailyMealSummary } = require('../controllers/TrackerControllers');
const { middleware } = require('../middlewares/Authmiddleware');

router.post(["/addfoodTrack", "/addfoodtrack"], middleware, addFoodTrack);
router.get(["/summary/:id", "/mytracks/summary/:id"], middleware, getDailyMealSummary);
router.get(["/summary/:id/:date", "/mytracks/summary/:id/:date"], middleware, getDailyMealSummary);
router.get(["/mytrack/:id", "/mytracks/:id"], middleware, myTrack);
router.get(["/mytrack/:id/:date", "/mytracks/:id/:date"], middleware, myTrackDate);

module.exports = router;
