const Usage = require('../models/Usage');
const { cleanRows, summarize } = require('./data');

async function seedUsage(inputRows) {
  await Usage.init();
  if (await Usage.estimatedDocumentCount() > 0) return { seeded: false, count: await Usage.estimatedDocumentCount() };
  const rows = cleanRows(inputRows);
  if (rows.length) await Usage.insertMany(rows, { ordered: true });
  return { seeded: true, count: rows.length };
}

async function getUsage({ service, from, to, search }) {
  const filter = {};
  if (service && service !== 'all') filter.service = service.trim().toLowerCase();
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = from;
    if (to) filter.date.$lte = to;
  }
  if (search) {
    const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const expression = new RegExp(safeSearch, 'i');
    filter.$or = [{ service: expression }, { region: expression }];
  }

  const [rows, services] = await Promise.all([
    Usage.find(filter).select('-_id -__v').sort({ date: 1, service: 1 }).lean().exec(),
    Usage.distinct('service')
  ]);
  return { rows, summary: summarize(rows), services: services.sort() };
}

module.exports = { getUsage, seedUsage };
