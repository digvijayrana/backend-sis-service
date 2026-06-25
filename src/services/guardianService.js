const AppError = require("../errors/AppError");
const repo = require("../repository/guardianRepo");
const { publish } = require("../kafka/kafka");

async function getGuardians(searchTerm) {
  return await repo.list(searchTerm);
}

async function createGuardian(body) {
  const { name, phone, email } = body;

  if (!name) throw new AppError(400, "Name is required");

  const guardianData = {
    name,
    phone: phone || null,
    email: email || null
  };

  const result = await repo.create(guardianData);

  await publish("guardian.created", result);

  return formatGuardianResponse(result);
}


async function getGuardianById(id) {
  try {
    const guardian = await repo.getById(id);
    if (!guardian) throw new AppError(404, "Guardian not found");
    return guardian;
  } catch (error) {
    throw new AppError(500, "Error fetching guardian: " + error.message);
  }
}

const formatGuardianResponse = (guardian) => {
  return {
    id: guardian.id,
    name: guardian.name,
    phone: guardian.phone,
    email: guardian.email
  };
};

module.exports = { getGuardians, createGuardian,getGuardianById };

