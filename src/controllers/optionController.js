const pollService = require("../services/pollService");

const validId = (value) => /^\d+$/.test(value) && Number(value) > 0;

async function vote(req, res) {
  if (!validId(req.params.id))
    return res.status(400).json({ error: "invalid option id" });
  const option = await pollService.vote(Number(req.params.id));
  if (!option) return res.status(404).json({ error: "option not found" });
  return res.json({ data: option });
}

async function remove(req, res) {
  if (!validId(req.params.id))
    return res.status(400).json({ error: "invalid option id" });
  const result = await pollService.deleteOption(Number(req.params.id));
  if (result.error === "not_found")
    return res.status(404).json({ error: "option not found" });
  if (result.error === "has_votes")
    return res
      .status(409)
      .json({ error: "option has votes; deletion is blocked" });
  return res.json({ message: "option deleted" });
}

module.exports = { vote, remove };
