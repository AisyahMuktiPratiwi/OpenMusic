const express = require('express');
const AuthenticationsHandler = require('../handlers/authentications');

const router = express.Router();
const authenticationsHandler = new AuthenticationsHandler();

router.post('/', (req, res, next) => authenticationsHandler.postAuthenticationHandler(req, res, next));
router.put('/', (req, res, next) => authenticationsHandler.putAuthenticationHandler(req, res, next));
router.delete('/', (req, res, next) => authenticationsHandler.deleteAuthenticationHandler(req, res, next));

module.exports = router;