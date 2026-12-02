const Usage = require('../models/Usage');
const { cleanRows, summarize } = require('./data');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function seedUsage(inputRows) {
  await Usage.init();
  if (await Usage.estimatedDocumentCount() > 0) {
    return { seeded: false, count: await Usage.estimatedDocumentCount() };
  }
  const rows = cleanRows(inputRows);
  if (rows.length) await Usage.insertMany(rows, { ordered: true });
  return { seeded: true, count: rows.length };
}

function filterCleanedRows(cleanedRows, { service, from, to, search }) {
  const normalizedService = service && service !== 'all' ? service.trim().toLowerCase() : '';
  const expression = search ? new RegExp(escapeRegex(search), 'i') : null;

  const rows = cleanedRows.filter((row) => {
    if (normalizedService && row.service !== normalizedService) return false;
    if (from && row.date < from) return false;
    if (to && row.date > to) return false;
    if (expression && !expression.test(row.service) && !expression.test(row.region)) return false;
    return true;
  });

  const services = [...new Set(cleanedRows.map((row) => row.service))].sort();
  return { rows, summary: summarize(rows), services };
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
    const expression = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ service: expression }, { region: expression }];
  }

  const [rows, services] = await Promise.all([
    Usage.find(filter).select('-_id -__v').sort({ date: 1, service: 1 }).lean().exec(),
    Usage.distinct('service')
  ]);
  return { rows, summary: summarize(rows), services: services.sort() };
}

module.exports = { filterCleanedRows, getUsage, seedUsage };
