const express = require("express");
const { listRoles, createRole, updateRolePermissions, deleteRole } = require("../controllers/roleController");
const { authenticateToken } = require("../middleware/authMiddleware");
const { requirePermission } = require("../middleware/permissionMiddleware");

const router = express.Router();
router.use(authenticateToken);
router.get("/", requirePermission("roles.read"), listRoles);
router.post("/", requirePermission("roles.manage"), createRole);
router.put("/:id/permissions", requirePermission("roles.manage"), updateRolePermissions);
router.delete("/:id", requirePermission("roles.manage"), deleteRole);
module.exports = router;