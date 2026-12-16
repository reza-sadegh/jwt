const { User, Role, Permission } = require("../models");

function requirePermission(permissionName) {
    return async (req, res, next) => {
        try {
            const user = await User.findByPk(req.auth.userId, {
                attributes: ["id", "is_active"],
                include: [{
                    model: Role, as: "roles", through: { attributes: [] },
                    include: [{ model: Permission, as: "permissions", attributes: ["name"], through: { attributes: [] } }]
                }]
            });
            if (!user || !user.is_active) return res.status(403).json({ message: "User is inactive or unavailable." });
            const allowed = user.roles.some(role => role.permissions.some(p => p.name === permissionName));
            if (!allowed) return res.status(403).json({ message: "Permission denied." });
            return next();
        } catch (error) { return next(error); }
    };
}

module.exports = { requirePermission };