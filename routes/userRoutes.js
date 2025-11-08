import express from 'express';
import { authCheck } from '../middlewares/authCheck.js';
import { checkPermission } from '../middlewares/roleCheck.js';
import db from '../config/db.js';

const router = express.Router();

// Get all users
router.get('/users', authCheck, checkPermission('view_users'), async (req, res) => {
  try {
    const [users] = await db.query(`
      SELECT u.*, r.name as role_name 
      FROM users u
      LEFT JOIN roles r ON u.role_id = r.id
      ORDER BY u.created_at DESC
    `);
    
    res.json({
      success: true,
      users: users.map(user => ({
        ...user,
        password: undefined
      }))
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users'
    });
  }
});

// Get single user
router.get('/users/:id', authCheck, checkPermission('view_users'), async (req, res) => {
  try {
    const [user] = await db.query(`
      SELECT u.*, r.name as role_name 
      FROM users u
      LEFT JOIN roles r ON u.role_id = r.id
      WHERE u.id = ?
    `, [req.params.id]);

    if (!user[0]) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Remove password from response
    const { password, ...userData } = user[0];
    
    res.json({
      success: true,
      user: userData
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user'
    });
  }
});

// Create user
router.post('/users', authCheck, checkPermission('create_user'), async (req, res) => {
  const { name, email, password, roleId } = req.body;
  
  try {
    // Check if email exists
    const [existingUser] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUser.length) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists'
      });
    }

    const connection = await db.getConnection();
    await connection.beginTransaction();
    
    try {
      const [result] = await connection.query(
        'INSERT INTO users (name, email, password, role_id) VALUES (?, ?, ?, ?)',
        [name, password, email, roleId]
      );
      
      await connection.commit();
      
      res.json({
        success: true,
        id: result.insertId,
        message: 'User created successfully'
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating user'
    });
  }
});

// Update user
router.put('/users/:id', authCheck, checkPermission('edit_user'), async (req, res) => {
  const { name, email, roleId, active } = req.body;
  
  try {
    const connection = await db.getConnection();
    await connection.beginTransaction();
    
    try {
      await connection.query(
        'UPDATE users SET name = ?, email = ?, role_id = ?, active = ?, updated_at = NOW() WHERE id = ?',
        [name, email, roleId, active, req.params.id]
      );
      
      await connection.commit();
      
      res.json({
        success: true,
        message: 'User updated successfully'
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating user'
    });
  }
});

// Delete user
router.delete('/users/:id', authCheck, checkPermission('delete_user'), async (req, res) => {
  try {
    const connection = await db.getConnection();
    await connection.beginTransaction();
    
    try {
      // First check if user exists
      const [user] = await connection.query('SELECT id FROM users WHERE id = ?', [req.params.id]);
      
      if (!user.length) {
        await connection.rollback();
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      // Delete user
      await connection.query('DELETE FROM users WHERE id = ?', [req.params.id]);
      
      await connection.commit();
      
      res.json({
        success: true,
        message: 'User deleted successfully'
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting user'
    });
  }
});

export default router;