
const express = require("express");
const { body } = require("express-validator");
const validate = require("../middleware/validateMiddleware");

const {
    listUsers,
    createUser,
    setUserRoles,
    setUserActive,
    deleteUser,
    updateUserPassword
} = require("../controllers/userController");

const {
    authenticateToken
} = require("../middleware/authMiddleware");

const {
    requirePermission
} = require("../middleware/permissionMiddleware");

const router = express.Router();

// All user routes require authentication
router.use(authenticateToken);


// Create a user with selected roles
router.post(
    "/",
    requirePermission("users.update"),
    [
        body("username").isString().trim().isLength({ min: 3, max: 50 }),
        body("email").isEmail().normalizeEmail(),
        body("password").isString().isLength({ min: 12, max: 200 }),
        body("roleIds").isArray({ min: 1 })
    ],
    validate,
    createUser
);
// Get all users
router.get(
    "/",
    requirePermission("users.read"),
    listUsers
);

// Update user roles
router.put(
    "/:id/roles",
    requirePermission("users.update"),
    setUserRoles
);

// Activate or deactivate user
router.patch(
    "/:id/status",
    requirePermission("users.update"),
    setUserActive
);

// Delete a specific user
router.delete(
    "/:id",
    requirePermission("users.delete"),
    deleteUser
);

// Update a specific user's password
router.patch(
    "/:id/password",
    requirePermission("users.update"),
    updateUserPassword
);

module.exports = router;
