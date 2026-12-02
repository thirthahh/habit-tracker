const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

exports.getAll = async (req, res) => {
  try {
    const habits = await prisma.habit.findMany({
      where: { userId: req.user.userId },
      include: { logs: { orderBy: { date: "asc" } } },
      orderBy: { createdAt: "desc" },
    });
    res.json(habits);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Habit name is required" });
    }
    const habit = await prisma.habit.create({ 
      data: { name: name.trim(), userId: req.user.userId } 
    });
    res.status(201).json(habit);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const habit = await prisma.habit.findUnique({ where: { id } });
    if (!habit || habit.userId !== req.user.userId) {
      return res.status(404).json({ error: "Habit not found" });
    }
    await prisma.habit.delete({ where: { id } });
    res.status(204).send();
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.logToday = async (req, res) => {
  try {
    const habitId = Number(req.params.id);
    const habit = await prisma.habit.findUnique({ where: { id: habitId } });
    if (!habit || habit.userId !== req.user.userId) {
      return res.status(404).json({ error: "Habit not found" });
    }
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const log = await prisma.habitLog.create({ data: { habitId, date: today } });
    res.status(201).json(log);
  } catch (e) {
    if (e.code === "P2002") return res.status(409).json({ error: "Already checked in today" });
    res.status(500).json({ error: e.message });
  }
};

exports.getLogs = async (req, res) => {
  try {
    const habitId = Number(req.params.id);
    const habit = await prisma.habit.findUnique({ where: { id: habitId } });
    if (!habit || habit.userId !== req.user.userId) {
      return res.status(404).json({ error: "Habit not found" });
    }
    const logs = await prisma.habitLog.findMany({
      where: { habitId },
      orderBy: { date: "asc" },
    });
    res.json(logs);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};