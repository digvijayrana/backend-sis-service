const AppError = require("../errors/AppError");
const repo = require("../repository/staffRepo");

async function getStaff(tenantId, offset, size) {
  return await repo.list(tenantId, offset, size);
}

async function getStaffById(tenantId, id) {
  const staff = await repo.getById(tenantId, id);
  if (!staff) throw new AppError(404, "Staff not found", "STAFF_NOT_FOUND");
  return staff;
}

async function createStaff(tenantId, body) {
  try {
    if (!body.name) throw new AppError(400,"Name Required");
    if (!body.email) throw new AppError(400,"Email Required");
    return await repo.create(tenantId, body);
  } catch (error) {
    throw error;
  }
}

async function updateStaff(tenantId, id, body) {
  const staff = await repo.update(tenantId, id, body);
  if (!staff) throw new AppError(404, "Staff not found", "STAFF_NOT_FOUND");
  return staff;
}

module.exports = { getStaff, getStaffById, createStaff, updateStaff };
