const AppError = require("../errors/AppError");
const repo = require("../repository/feeRepo");

const getFeePlans = async () => {
  const plans = await repo.findAllPlans();
  return plans;
};

module.exports = {
  getFeePlans
};
