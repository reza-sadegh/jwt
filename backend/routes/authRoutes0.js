const express = require("express");
const { body } = require("express-validator");
const { register, login, me } = require("../controllers/authController");
const { authenticateToken } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

const router = express.Router();

router.post("/register", [
    body("username").isString().trim().isLength({ min: 3, max: 50 }),
    body("email").isEmail().normalizeEmail(),
    body("password").isString().isLength({ min: 12, max: 200 })
], validate, register);

router.post("/login", [
    body("username").isString().trim().notEmpty(),
    body("password").isString().notEmpty()
], validate, login);

router.get("/me", authenticateToken, me);
module.exports = router;