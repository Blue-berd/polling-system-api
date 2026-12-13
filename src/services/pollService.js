const questions = require("../models/question");
const options = require("../models/option");

// Override API_ORIGIN when deployed behind a public hostname or reverse proxy.
const apiOrigin = (
  process.env.API_ORIGIN || `http://localhost:${process.env.PORT || 8000}`
).replace(/\/$/, "");
const voteUrl = (id) => `${apiOrigin}/options/${id}/add_vote`;

function questionPayload(question) {
  if (!question) return null;

  return {
    ...question,
    options: question.options.map((option) => ({
      ...option,
      link_to_vote: voteUrl(option.id),
    })),
  };
}

async function addOption(questionId, text) {
  // Verify the parent exists before inserting; foreign keys provide a second guard.
  if (!(await questions.findById(questionId))) return null;

  await options.create(questionId, text);
  return questionPayload(await questions.findById(questionId));
}

async function deleteQuestion(id) {
  const question = await questions.findById(id);
  if (!question) return { error: "not_found" };
  if (question.options.some((option) => option.votes > 0)) {
    return { error: "has_votes" };
  }

  return (await questions.deleteById(id))
    ? { deleted: true }
    : { error: "not_found" };
}

async function deleteOption(id) {
  const option = await options.findById(id);
  if (!option) return { error: "not_found" };
  if (option.votes > 0) return { error: "has_votes" };

  await options.deleteById(id);
  return { deleted: true };
}

async function vote(id) {
  const option = await options.incrementVotes(id);
  return option ? { ...option, link_to_vote: voteUrl(option.id) } : null;
}

module.exports = {
  all: () => questions.findAll(),
  get: async (id) => questionPayload(await questions.findById(id)),
  create: async (title) => questionPayload(await questions.create(title)),
  addOption,
  deleteQuestion,
  deleteOption,
  vote,
};
