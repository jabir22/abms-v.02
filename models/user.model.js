import db from '../config/db.js'; // ✅ সঠিক

export const findUserByEmail = async (email) => {
  const [rows] = await db.query(
    'SELECT id FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  return rows;
};

export const insertUser = async ({
  uuid,
  owner_id,
  role_id,
  name,
  email,
  phone,
  password_hash,
  tenant_id,
}) => {
  const [result] = await db.query(
    `INSERT INTO users (uuid, owner_id, role_id, name, email, phone, password_hash, tenant_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [uuid, owner_id, role_id, name, email, phone, password_hash, tenant_id]
  );
  return result.insertId;
};
