import { query } from '../config/db.js';

export async function logAdminAction(req, action, entityType, entityId = null, details = null) {
  try {
    await query(
      `INSERT INTO admin_logs (admin_id, admin_email, action, entity_type, entity_id, details)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        req.user?.id || null,
        req.user?.email || null,
        action,
        entityType || null,
        entityId !== null && entityId !== undefined ? String(entityId) : null,
        details ? JSON.stringify(details) : null,
      ]
    );
  } catch (err) {
    console.error('Audit log error:', err.message);
  }
}
