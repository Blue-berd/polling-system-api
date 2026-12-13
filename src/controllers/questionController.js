const pollService = require("../services/pollService");

const numericId = (value) => /^\d+$/.test(value) && Number(value) > 0;
const cleanText = (value) => (typeof value === "string" ? value.trim() : "");

async function create(req, res) {
  const title = cleanText(req.body.title);
  if (!title) return res.status(400).json({ error: "title is required" });
  if (title.length > 300)
    return res
      .status(400)
      .json({ error: "title must be 300 characters or fewer" });
  return res.status(201).json({ data: await pollService.create(title) });
}

async function addOption(req, res) {
  if (!numericId(req.params.id))
    return res.status(400).json({ error: "invalid question id" });
  const text = cleanText(req.body.text);
  if (!text) return res.status(400).json({ error: "text is required" });
  if (text.length > 200)
    return res
      .status(400)
      .json({ error: "option text must be 200 characters or fewer" });
  const question = await pollService.addOption(Number(req.params.id), text);
  if (!question) return res.status(404).json({ error: "question not found" });
  return res.status(201).json({ data: question });
}

async function show(req, res) {
  if (!numericId(req.params.id))
    return res.status(400).json({ error: "invalid question id" });
  const question = await pollService.get(Number(req.params.id));
  if (!question) return res.status(404).json({ error: "question not found" });
  return res.json({ data: question });
}

async function remove(req, res) {
  if (!numericId(req.params.id))
    return res.status(400).json({ error: "invalid question id" });
  const result = await pollService.deleteQuestion(Number(req.params.id));
  if (result.error === "not_found")
    return res.status(404).json({ error: "question not found" });
  if (result.error === "has_votes")
    return res
      .status(409)
      .json({ error: "question has votes; remove is blocked" });
  return res.status(200).json({ message: "question deleted" });
}

module.exports = { create, addOption, show, remove };
