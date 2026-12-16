const { Person, Jub } = require("../models");
const sequelize = require("../config/database");

function positiveInt(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

exports.listPersons = async (req, res, next) => {
  try {
    const page = positiveInt(req.query.page, 1);
    const limit = Math.min(100, positiveInt(req.query.limit, 10));
    const { count, rows } = await Person.findAndCountAll({
      order: [["id", "ASC"]],
      limit,
      offset: (page - 1) * limit
    });
    res.json({ data: rows, page, limit, total: count, totalPages: Math.max(1, Math.ceil(count / limit)) });
  } catch (error) { next(error); }
};

exports.listJubs = async (req, res, next) => {
  try {
    const rows = await Jub.findAll({ order: [["ld", "ASC"]] });
    res.json({ data: rows });
  } catch (error) { next(error); }
};


exports.createJub = async (req, res, next) => {
  try {
    const value = typeof req.body.jub === "string" ? req.body.jub.trim() : "";
    if (!value) return res.status(400).json({ message: "Jub name is required." });
    if (value.length > 10) return res.status(400).json({ message: "Jub name must be 10 characters or fewer." });
    const existing = await Jub.findOne({ where: { jub: value } });
    if (existing) return res.status(409).json({ message: "This jub already exists." });
    const jub = await Jub.create({ jub: value });
    res.status(201).json({ message: "Jub created successfully.", data: jub });
  } catch (error) { next(error); }
};

exports.updateJub = async (req, res, next) => {
  try {
    const jub = await Jub.findByPk(req.params.id);
    if (!jub) return res.status(404).json({ message: "Jub not found." });
    const value = typeof req.body.jub === "string" ? req.body.jub.trim() : "";
    if (!value) return res.status(400).json({ message: "Jub name is required." });
    if (value.length > 10) return res.status(400).json({ message: "Jub name must be 10 characters or fewer." });
    const existing = await Jub.findOne({ where: { jub: value } });
    if (existing && Number(existing.ld) !== Number(jub.ld)) {
      return res.status(409).json({ message: "This jub already exists." });
    }
    const oldValue = jub.jub;
    await sequelize.transaction(async transaction => {
      await Person.update({ jub: value }, { where: { jub: oldValue }, transaction });
      await jub.update({ jub: value }, { transaction });
    });
    res.json({ message: "Jub updated successfully.", data: jub });
  } catch (error) { next(error); }
};

exports.deleteJub = async (req, res, next) => {
  try {
    const jub = await Jub.findByPk(req.params.id);
    if (!jub) return res.status(404).json({ message: "Jub not found." });
    const assignedCount = await Person.count({ where: { jub: jub.jub } });
    if (assignedCount > 0) {
      return res.status(409).json({ message: `This jub is assigned to ${assignedCount} person(s). Reassign those persons before deleting it.` });
    }
    await jub.destroy();
    res.json({ message: "Jub deleted successfully." });
  } catch (error) { next(error); }
};

exports.getPerson = async (req, res, next) => {
  try {
    const person = await Person.findByPk(req.params.id);
    if (!person) return res.status(404).json({ message: "Person not found." });
    res.json({ data: person });
  } catch (error) { next(error); }
};

exports.createPerson = async (req, res, next) => {
  try {
    const { name, family, jub, hire_date } = req.body;
    if (typeof name !== "string" || !name.trim() || typeof family !== "string" || !family.trim()) {
      return res.status(400).json({ message: "Name and family are required." });
    }
    if (jub && !(await Jub.findOne({ where: { jub } }))) {
      return res.status(400).json({ message: "Selected jub does not exist." });
    }
    const person = await Person.create({
      name: name.trim(), family: family.trim(), jub: jub || null, hire_date: hire_date || null
    });
    res.status(201).json({ message: "Person created successfully.", data: person });
  } catch (error) { next(error); }
};

exports.updatePerson = async (req, res, next) => {
  try {
    const person = await Person.findByPk(req.params.id);
    if (!person) return res.status(404).json({ message: "Person not found." });
    const { name, family, jub, hire_date } = req.body;
    if (typeof name !== "string" || !name.trim() || typeof family !== "string" || !family.trim()) {
      return res.status(400).json({ message: "Name and family are required." });
    }
    if (jub && !(await Jub.findOne({ where: { jub } }))) {
      return res.status(400).json({ message: "Selected jub does not exist." });
    }
    await person.update({ name: name.trim(), family: family.trim(), jub: jub || null, hire_date: hire_date || null });
    res.json({ message: "Person updated successfully.", data: person });
  } catch (error) { next(error); }
};

exports.deletePerson = async (req, res, next) => {
  try {
    const person = await Person.findByPk(req.params.id);
    if (!person) return res.status(404).json({ message: "Person not found." });
    await person.destroy();
    res.json({ message: "Person deleted successfully." });
  } catch (error) { next(error); }
};
