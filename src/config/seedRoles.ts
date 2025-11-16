import { Role } from "../models/Role";

export const seedRoles = async () => {
  const count = await Role.countDocuments();

  if (count === 0) {
    await Role.insertMany([
      { name: "organizer" },
      { name: "participant" },
    ]);

    console.log("🌱 Roles iniciales creados");
  }
};
