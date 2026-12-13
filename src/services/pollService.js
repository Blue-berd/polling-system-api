const questions = require('../models/question');
const options = require('../models/option');
const db = require('../models/database');

// Override API_ORIGIN when deployed behind a public hostname or reverse proxy.
const apiOrigin = (process.env.API_ORIGIN || `http://localhost:${process.env.PORT || 8000}`).replace(/\/$/, '');
const voteUrl = (id) => `${apiOrigin}/options/${id}/add_vote`;
function questionPayload(question) {
  if (!question) return null;
  return { ...question, options: question.options.map((option) => ({
    ...option,
    link_to_vote: voteUrl(option.id),
  })) };
}

function addOption(questionId, text) {
  // Verify the parent exists before inserting; FK protection is a second guard.
  if (!questions.findById(questionId)) return null;
  options.create(questionId, text);
  return questionPayload(questions.findById(questionId));
}

function deleteQuestion(id) {
  const question = questions.findById(id);
  if (!question) return { error: 'not_found' };
  if (question.options.some((option) => option.votes > 0)) return { error: 'has_votes' };
  return questions.deleteById(id) ? { deleted: true } : { error: 'not_found' };
}

function deleteOption(id) {
  const option = options.findById(id);
  if (!option) return { error: 'not_found' };
  if (option.votes > 0) return { error: 'has_votes' };
  options.deleteById(id);
  return { deleted: true };
}

function vote(id) {
  // SQLite update is atomic, so concurrent votes cannot overwrite each other.
  const option = options.incrementVotes(id);
  return option ? { ...option, link_to_vote: voteUrl(option.id) } : null;
}

module.exports = {
  all: () => questions.findAll(),
  get: (id) => questionPayload(questions.findById(id)),
  create: (title) => questionPayload(questions.create(title)),
  addOption,
  deleteQuestion,
  deleteOption,
  vote,
};
