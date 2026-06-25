const repo = require("../repository/financeRepo");
const AppError = require("../errors/AppError");

async function getRequired(fetcher, notFoundMessage) {
  const data = await fetcher();
  if (!data) throw new AppError(404, notFoundMessage);
  return data;
}

module.exports = {
  listFeeStructures: repo.listFeeStructures,
  getFeeStructure: (id) => getRequired(() => repo.getFeeStructure(id), "Fee structure not found"),
  createFeeStructure: repo.createFeeStructure,
  updateFeeStructure: (id, dto) => getRequired(() => repo.updateFeeStructure(id, dto), "Fee structure not found"),

  listFeeDemands: repo.listFeeDemands,
  getFeeDemand: (id) => getRequired(() => repo.getFeeDemand(id), "Fee demand not found"),
  createFeeDemand: repo.createFeeDemand,
  updateFeeDemand: (id, dto) => getRequired(() => repo.updateFeeDemand(id, dto), "Fee demand not found"),

  listPayments: repo.listPayments,
  getPayment: (tenantId, id) => getRequired(() => repo.getPayment(tenantId, id), "Payment not found"),

  listRefunds: repo.listRefunds,
  getRefund: (id) => getRequired(() => repo.getRefund(id), "Refund not found"),
  createRefund: repo.createRefund,
  updateRefund: (id, dto) => getRequired(() => repo.updateRefund(id, dto), "Refund not found"),

  listReconciliations: repo.listReconciliations,
  createReconciliation: repo.createReconciliation,
  getSetting: repo.getSetting,
  saveSetting: repo.saveSetting,
  classFeeStatus: repo.classFeeStatus,
  report: repo.report,
};
