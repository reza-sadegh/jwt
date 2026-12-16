require("dotenv").config();

const readline = require("readline");
const bcrypt = require("bcryptjs");
const { Op } = require("sequelize");
const sequelize = require("../config/database");
const { User, Role } = require("../models");

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = question => new Promise(resolve => rl.question(question, resolve));

async function main() {
    try {
        const username = (await ask("Admin username: ")).trim();
        const email = (await ask("Admin email: ")).trim().toLowerCase();
        const password = await ask("Admin password: ");

        if (!username || !email || !password) throw new Error("All fields are required.");
        if (password.length < 12) throw new Error("Password must be at least 12 characters.");

        await sequelize.authenticate();
        const role = await Role.findOne({ where: { name: "admin" } });
        if (!role) throw new Error("Admin role not found. Create the initial roles first.");

        const existing = await User.findOne({ where: { [Op.or]: [{ username }, { email }] } });
        if (existing) throw new Error("Username or email already exists.");

        const hash = await bcrypt.hash(password, 12);
        await sequelize.transaction(async transaction => {
            const user = await User.create({
                username, email, password: hash, is_active: true
            }, { transaction });
            await user.addRole(role, { transaction });
            console.log(`Admin account created. User ID: ${user.id}`);
        });
    } catch (error) {
        console.error("Admin creation failed:", error.message);
        process.exitCode = 1;
    } finally {
        await sequelize.close();
        rl.close();
    }
}

main();