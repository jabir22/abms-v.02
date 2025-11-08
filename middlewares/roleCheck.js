// roleCheck.js - Role & Permission based middleware
import db from '../config/db.js';

// কোন রোলের জন্য পারমিশন লিস্ট লোড করে
async function loadPermissions(role_id) {
  if (!role_id) return [];
  
  const [roles] = await db.query(
    'SELECT permissions FROM roles WHERE id = ?',
    [role_id]
  );
  
  if (!roles.length) return [];
  
  try {
    if (!roles[0].permissions) return [];
    if (typeof roles[0].permissions === 'string') {
      return JSON.parse(roles[0].permissions);
    }
    return roles[0].permissions;
  } catch (err) {
    console.error('Error parsing permissions:', err);
    return [];
  }
}

// রোল চেক মিডলওয়্যার
export const checkRole = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      if (!req.session?.user?.role_id) {
        return res.status(403).json({
          success: false,
          message: 'অনুমতি নেই'
        });
      }

      // রোল আইডি দিয়ে রোল ডেটা লোড করি
      const [roles] = await db.query(
        'SELECT slug FROM roles WHERE id = ?',
        [req.session.user.role_id]
      );

      if (!roles.length) {
        return res.status(403).json({
          success: false,
          message: 'ভুল রোল আইডি'
        });
      }

      const userRole = roles[0].slug;

      // চেক করি ইউজারের রোল অনুমোদিত কিনা
      if (allowedRoles.includes(userRole)) {
        next();
      } else {
        res.status(403).json({
          success: false,
          message: 'এই পেজ দেখার অনুমতি নেই'
        });
      }
    } catch (err) {
      console.error('Role check error:', err);
      res.status(500).json({
        success: false,
        message: 'রোল চেক করতে সমস্যা হয়েছে'
      });
    }
  };
};

// পারমিশন চেক মিডলওয়্যার 
export const checkPermission = (...requiredPermissions) => {
  return async (req, res, next) => {
    try {
      if (!req.session?.user?.role_id) {
        return res.status(403).json({
          success: false,
          message: 'অনুমতি নেই'
        });
      }

      // ইউজারের রোলের পারমিশন লোড করি
      const userPermissions = await loadPermissions(req.session.user.role_id);

      // owner রোল সব পারমিশন পায়
      const [roles] = await db.query(
        'SELECT slug FROM roles WHERE id = ?',
        [req.session.user.role_id]
      );
      
      if (roles[0]?.slug === 'owner') {
        return next();
      }

      // চেক করি সব রিকোয়ার্ড পারমিশন আছে কিনা
      const hasAllPermissions = requiredPermissions.every(
        permission => userPermissions.includes(permission)
      );

      if (hasAllPermissions) {
        next();
      } else {
        res.status(403).json({
          success: false,
          message: 'এই কাজের অনুমতি নেই'
        });
      }
    } catch (err) {
      console.error('Permission check error:', err);
      res.status(500).json({
        success: false,
        message: 'পারমিশন চেক করতে সমস্যা হয়েছে'
      });
    }
  };
};