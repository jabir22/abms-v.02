import db from '../config/db.js';

export const insertOwner = async ({ uuid, name, email, phone, tenant_id }) => {
  const [result] = await db.query(
    `INSERT INTO owners (uuid, name, email, phone, tenant_id)
     VALUES (?, ?, ?, ?, ?)`,
    [uuid, name, email, phone, tenant_id]
  );
  return result.insertId;
};
