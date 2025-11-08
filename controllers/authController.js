import db from '../config/db.js';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';




import { generateSystemId } from '../utils/generateSystemId.js';
import { insertOwner } from '../models/owner.model.js';
import { insertRole } from '../models/role.model.js';
import { findUserByEmail, insertUser } from '../models/user.model.js';




// Login
// 🔐 Login Controller
export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  console.log('🔐 Login attempt:', email);

  // ✅ ফিল্ড চেক
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'ইমেইল এবং পাসওয়ার্ড প্রয়োজন' });
  }

  try {
    // ✅ ইউজার খুঁজে বের করলাম
    const [results] = await db.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);

    if (results.length === 0) {
      return res.status(401).json({ success: false, message: 'ইউজার পাওয়া যায়নি' });
    }

    const user = results[0];

    // ✅ পাসওয়ার্ড মিলালাম
    const match = await bcrypt.compare(password, user.password_hash);
    console.log('🔍 Password match:', match);

    if (match) {
      // ✅ সেশন সেট করলাম
      req.session.loggedIn = true;
      req.session.user = {
        id: user.id,
        email: user.email,
        name: user.name,
        role_id: user.role_id,
        tenant_id: user.tenant_id,
      };
      // dashboard এ রিডাইরেক্ট
      return res.json({ success: true, redirect: '/' });
    } else {
      return res.status(401).json({ success: false, message: 'পাসওয়ার্ড ভুল হয়েছে' });
    }

  } catch (err) {
    console.error('❌ Login Error:', err.message);
    return res.status(500).json({ success: false, message: 'সার্ভার সমস্যা হয়েছে' });
  }
};


// Signup
export const signupOwner = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'সব ফিল্ড পূরণ করুন' });
    }

    const existing = await findUserByEmail(email);
    if (existing.length > 0) {
      return res.status(409).json({ error: 'ইমেইল ইতিমধ্যে ব্যবহার হয়েছে' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const uuid = uuidv4();
    const tenant_id = Date.now(); // মালিকের নিজস্ব tenant_id

    // ✅ Step 1: মালিক ইনসার্ট
    const owner_id = await insertOwner({ uuid, name, email, phone, tenant_id });

    // ✅ Step 2: owner রোল ইনসার্ট
    const role_id = await insertRole({
      name: 'Owner',
      slug: 'owner',
      description: 'System owner with full access',
      permissions: ['create_user', 'create_role', 'assign_permission', 'view_all'],
      created_by: owner_id,
      tenant_id,
    });

    // ✅ Step 3: মালিক ইউজার ইনসার্ট
    const user_id = await insertUser({
      uuid: uuidv4(),
      owner_id,
      role_id,
      name,
      email,
      phone,
      password_hash: hashedPassword,
      tenant_id,
    });

    return res.status(201).json({
      success: true,
      message: 'মালিক সাইনআপ সফল হয়েছে!',
      owner_id,
      user_id,
      role_id,
      tenant_id,
      redirect: '/login',
    });

  } catch (err) {
    console.error('Signup Error:', err);
    return res.status(500).json({ error: 'সার্ভার সমস্যা হয়েছে' });
  }
};

// Logout
export const logoutUser = (req, res) => {
  req.session.destroy(err => {
    if (err) console.error(err);
    res.redirect('/login');
  });
};
