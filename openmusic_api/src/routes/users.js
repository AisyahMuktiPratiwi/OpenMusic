const express = require('express');
const UsersHandler = require('../handlers/users');

const router = express.Router();
const usersHandler = new UsersHandler();

router.post('/', (req, res, next) => usersHandler.postUserHandler(req, res, next));

module.exports = router;