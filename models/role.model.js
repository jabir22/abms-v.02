import db from '../config/db.js'; // ✅ db import করলাম config থেকে

export const insertRole = async ({ name, slug, description, permissions, created_by, tenant_id }) => {
  const [result] = await db.query(
    `INSERT INTO roles (name, slug, description, permissions, created_by, tenant_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [name, slug, description, JSON.stringify(permissions), created_by, tenant_id]
  );
  return result.insertId;
};
