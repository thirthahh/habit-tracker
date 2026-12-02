const express = require("express");
const router = express.Router();
const c = require("../controllers/habitsController");
const auth = require("../middleware/auth");

router.get("/", auth, c.getAll);
router.post("/", auth, c.create);
router.delete("/:id", auth, c.remove);
router.post("/:id/log", auth, c.logToday);
router.get("/:id/logs", auth, c.getLogs);

module.exports = router;