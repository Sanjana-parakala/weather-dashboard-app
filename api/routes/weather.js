'use strict';

var express = require('express');
var router = express.Router();
var weatherController = require('../controllers/weatherController');

router.get('/search', weatherController.search);
router.get('/recent', weatherController.recent);
router.delete('/delete/:id', weatherController.remove);

module.exports = router;
