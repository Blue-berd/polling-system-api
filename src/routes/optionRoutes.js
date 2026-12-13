const express = require('express');
const controller = require('../controllers/optionController');
const router = express.Router();

router.post('/:id/add_vote', controller.vote);
router.delete('/:id/delete', controller.remove);

module.exports = router;
