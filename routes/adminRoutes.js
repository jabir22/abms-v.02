import express from 'express';
import { authCheck } from '../middlewares/authCheck.js';
import { checkPermission } from '../middlewares/roleCheck.js';
import db from '../config/db.js';

const router = express.Router();

// Role Management UI
// Role Management UI
router.get('/roles', authCheck, checkPermission('view_users'), async (req, res) => {
  res.render('admin/roles', {
    user: req.session.user,
    page: 'roles',
    title: 'Role Management'
  });
});

// API Routes for Role Management
router.get('/roles/data', authCheck, checkPermission('view_users'), async (req, res) => {
  try {
    const [roles] = await db.query('SELECT * FROM roles ORDER BY created_at DESC');
    res.json(roles);
  } catch (error) {
    console.error('Error fetching roles:', error);
    res.status(500).json({ message: 'Error fetching roles' });
  }
});

router.get('/roles/:id', authCheck, checkPermission('view_users'), async (req, res) => {
  try {
    const [role] = await db.query('SELECT * FROM roles WHERE id = ?', [req.params.id]);
    if (!role[0]) {
      return res.status(404).json({ message: 'Role not found' });
    }
    
    try {
      const [permissions] = await db.query(
        'SELECT permission_name FROM role_permissions WHERE role_id = ?',
        [req.params.id]
      );
      role[0].permissions = permissions.map(p => p.permission_name);
    } catch (err) {
      if (err && err.code === 'ER_NO_SUCH_TABLE') {
        console.warn('role_permissions table missing, falling back to roles.permissions JSON');
        // Fallback to permissions stored in the roles.permissions column (may be JSON string)
        if (role[0].permissions) {
          try {
            role[0].permissions = typeof role[0].permissions === 'string'
              ? JSON.parse(role[0].permissions)
              : role[0].permissions;
          } catch (e) {
            role[0].permissions = [];
          }
        } else {
          role[0].permissions = [];
        }
      } else {
        throw err;
      }
    }

    res.json(role[0]);
  } catch (error) {
    console.error('Error fetching role:', error);
    res.status(500).json({ message: 'Error fetching role' });
  }
});

router.post('/roles', authCheck, checkPermission('manage_users'), async (req, res) => {
  console.log('POST /admin/roles - user:', req.session?.user, 'body:', req.body);
  const { name, description, permissions } = req.body;
  
  try {
    let parsedPermissions = permissions;
    
    // Ensure permissions is properly formatted JSON
    if (typeof permissions === 'string') {
      try {
        parsedPermissions = JSON.parse(permissions);
      } catch (err) {
        return res.status(400).json({ 
          success: false, 
          message: 'Invalid permissions format'
        });
      }
    }

    if (!Array.isArray(parsedPermissions)) {
      return res.status(400).json({
        success: false,
        message: 'Permissions must be an array'
      });
    }
    
    const connection = await db.getConnection();
    await connection.beginTransaction();
    
    try {
      const [result] = await connection.query(
        'INSERT INTO roles (name, description, permissions) VALUES (?, ?, ?)',
        [name, description, JSON.stringify(parsedPermissions)]
      );
      
      const roleId = result.insertId;
      
      if (parsedPermissions.length > 0) {
        const permissionValues = parsedPermissions.map(p => [roleId, p]);
        try {
          await connection.query(
            'INSERT INTO role_permissions (role_id, permission_name) VALUES ?',
            [permissionValues]
          );
        } catch (err) {
          if (err && err.code === 'ER_NO_SUCH_TABLE') {
            console.warn('role_permissions table missing, skipping role_permissions insert');
          } else {
            throw err;
          }
        }
      }
      
      await connection.commit();
      res.json({ 
        success: true,
        id: roleId, 
        message: 'Role created successfully' 
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error creating role:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error creating role: ' + error.message 
    });
  }
});

router.put('/roles/:id', authCheck, checkPermission('manage_users'), async (req, res) => {
  console.log('PUT /admin/roles/' + req.params.id + ' - user:', req.session?.user, 'body:', req.body);
  const { name, description, permissions } = req.body;
  const roleId = req.params.id;
  
  try {
    const connection = await db.getConnection();
    await connection.beginTransaction();
    
    try {
      await connection.query(
        'UPDATE roles SET name = ?, description = ? WHERE id = ?',
        [name, description, roleId]
      );
      
      try {
        await connection.query(
          'DELETE FROM role_permissions WHERE role_id = ?',
          [roleId]
        );
      } catch (err) {
        if (err && err.code === 'ER_NO_SUCH_TABLE') {
          console.warn('role_permissions table missing, skipping delete');
        } else {
          throw err;
        }
      }
      
      if (permissions && permissions.length > 0) {
        const permissionValues = permissions.map(p => [roleId, p]);
        try {
          await connection.query(
            'INSERT INTO role_permissions (role_id, permission_name) VALUES ?',
            [permissionValues]
          );
        } catch (err) {
          if (err && err.code === 'ER_NO_SUCH_TABLE') {
            console.warn('role_permissions table missing, skipping insert');
          } else {
            throw err;
          }
        }
      }
      
      await connection.commit();
      res.json({ message: 'Role updated successfully' });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error updating role:', error);
    res.status(500).json({ message: 'Error updating role' });
  }
});

router.delete('/roles/:id', authCheck, checkPermission('manage_users'), async (req, res) => {
  console.log('DELETE /admin/roles/' + req.params.id + ' - user:', req.session?.user);
  const roleId = req.params.id;
  
  try {
    const connection = await db.getConnection();
    await connection.beginTransaction();
    
      try {
      try {
        await connection.query('DELETE FROM role_permissions WHERE role_id = ?', [roleId]);
      } catch (err) {
        if (err && err.code === 'ER_NO_SUCH_TABLE') {
          console.warn('role_permissions table missing, skipping delete in role deletion');
        } else {
          throw err;
        }
      }

      await connection.query('DELETE FROM roles WHERE id = ?', [roleId]);
      
      await connection.commit();
      res.json({ message: 'Role deleted successfully' });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error deleting role:', error);
    res.status(500).json({ message: 'Error deleting role' });
  }
});

router.get('/permissions', authCheck, checkPermission('view_users'), async (req, res) => {
  try {
    const permissions = require('../utils/permissions');
    res.json(permissions);
  } catch (error) {
    console.error('Error fetching permissions:', error);
    res.status(500).json({ message: 'Error fetching permissions' });
  }
});
export default router;