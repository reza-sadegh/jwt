const { Role, Permission } = require("../models");

async function listRoles(req, res, next) {
    try {
        const roles = await Role.findAll({
            include: [{ model: Permission, as: "permissions", through: { attributes: [] } }],
            order: [["id", "ASC"]]
        });
        return res.json({ roles });
    } catch (error) { return next(error); }
}

async function createRole(req, res, next) {
    try {
        if (typeof req.body.name !== "string" || !req.body.name.trim()) {
            return res.status(400).json({ message: "Role name is required." });
        }
        const role = await Role.create({ name: req.body.name.trim(), description: req.body.description || null });
        return res.status(201).json({ role });
    } catch (error) { return next(error); }
}

async function updateRolePermissions(req, res, next) {
    try {
        const role = await Role.findByPk(req.params.id);
        if (!role) return res.status(404).json({ message: "Role not found." });
        const ids = req.body.permissionIds;
        if (!Array.isArray(ids) || ids.some(id => !Number.isInteger(Number(id)) || Number(id) <= 0)) {
            return res.status(400).json({ message: "permissionIds must be an array of positive integer IDs." });
        }
        const permissions = await Permission.findAll({ where: { id: ids } });
        if (permissions.length !== new Set(ids.map(Number)).size) return res.status(400).json({ message: "One or more permissions do not exist." });
        await role.setPermissions(permissions);
        return res.json({ message: "Role permissions updated." });
    } catch (error) { return next(error); }
}

async function deleteRole(req, res, next) {
    try {
        const role = await Role.findByPk(req.params.id);
        if (!role) return res.status(404).json({ message: "Role not found." });
        if (role.name === "admin") return res.status(400).json({ message: "The admin role cannot be deleted." });
        await role.destroy();
        return res.json({ message: "Role deleted." });
    } catch (error) { return next(error); }
}

module.exports = { listRoles, createRole, updateRolePermissions, deleteRole };