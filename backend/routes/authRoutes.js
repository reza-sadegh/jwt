
const express = require("express");
const { body } = require("express-validator");

const {
    register,
    login,
    me,
    changeMyPassword
} = require("../controllers/authController");

const { authenticateToken } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

const router = express.Router();

// Register
router.post("/register", [
    body("username")
        .isString()
        .trim()
        .isLength({ min: 3, max: 50 }),

    body("email")
        .isEmail()
        .normalizeEmail(),

    body("password")
        .isString()
        .isLength({ min: 12, max: 200 })
], validate, register);

// Login
router.post("/login", [
    body("username")
        .isString()
        .trim()
        .notEmpty(),

    body("password")
        .isString()
        .notEmpty()
], validate, login);

// Get current user
router.get(
    "/me",
    authenticateToken,
    me
);

// Change current user's own password
router.patch(
    "/change-password",
    authenticateToken,
    [
        body("currentPassword")
            .isString()
            .notEmpty(),

        body("newPassword")
            .isString()
            .isLength({ min: 12, max: 200 })
    ],
    validate,
    changeMyPassword
);

module.exports = router;
