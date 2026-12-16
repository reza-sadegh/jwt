const express = require("express");
const { listPermissions, createPermission, deletePermission } = require("../controllers/permissionController");
const { authenticateToken } = require("../middleware/authMiddleware");
const { requirePermission } = require("../middleware/permissionMiddleware");

const router = express.Router();
router.use(authenticateToken);
router.get("/", requirePermission("permissions.read"), listPermissions);
router.post("/", requirePermission("permissions.manage"), createPermission);
router.delete("/:id", requirePermission("permissions.manage"), deletePermission);
module.exports = router;