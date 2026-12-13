const express = require("express");
const controller = require("../controllers/questionController");
const pollService = require("../services/pollService");
const router = express.Router();

router.get("/", (_req, res) => res.json({ data: pollService.all() }));
router.post("/create", controller.create);
router.post("/:id/options/create", controller.addOption);
router.get("/:id", controller.show);
router.delete("/:id/delete", controller.remove);

module.exports = router;
