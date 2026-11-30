const { handleRequest } = require('./_lib/server');

module.exports = async (req, res) => {
  return handleRequest(req, res);
};
