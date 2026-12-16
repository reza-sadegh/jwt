const express = require("express");
const { authenticateToken } = require("../middleware/authMiddleware");
const { requirePermission } = require("../middleware/permissionMiddleware");
const controller = require("../controllers/personController");

const router = express.Router();
router.use(authenticateToken);
router.get("/jubs", requirePermission("content.read"), controller.listJubs);
router.post("/jubs", requirePermission("content.create"), controller.createJub);
router.put("/jubs/:id", requirePermission("content.update"), controller.updateJub);
router.delete("/jubs/:id", requirePermission("content.delete"), controller.deleteJub);
router.get("/", requirePermission("content.read"), controller.listPersons);
router.get("/:id", requirePermission("content.read"), controller.getPerson);
router.post("/", requirePermission("content.create"), controller.createPerson);
router.put("/:id", requirePermission("content.update"), controller.updatePerson);
router.delete("/:id", requirePermission("content.delete"), controller.deletePerson);
module.exports = router;
