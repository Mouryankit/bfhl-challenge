const express = require('express');
const router = express.Router();
const { getBfhl, postBfhl } = require('../controllers/bfhlController');

router.route('/')
    .get(getBfhl)
    .post(postBfhl);

module.exports = router;
