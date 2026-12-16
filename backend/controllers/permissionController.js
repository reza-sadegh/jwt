const { Permission } = require("../models");

async function listPermissions(req, res, next) {
    try {
        const permissions = await Permission.findAll({ order: [["id", "ASC"]] });
        return res.json({ permissions });
    } catch (error) { return next(error); }
}

async function createPermission(req, res, next) {
    try {
        if (typeof req.body.name !== "string" || !req.body.name.trim()) {
            return res.status(400).json({ message: "Permission name is required." });
        }
        const permission = await Permission.create({
            name: req.body.name.trim(),
            description: req.body.description || null
        });
        return res.status(201).json({ permission });
    } catch (error) { return next(error); }
}

async function deletePermission(req, res, next) {
    try {
        const permission = await Permission.findByPk(req.params.id);
        if (!permission) return res.status(404).json({ message: "Permission not found." });
        await permission.destroy();
        return res.json({ message: "Permission deleted." });
    } catch (error) { return next(error); }
}

module.exports = { listPermissions, createPermission, deletePermission };