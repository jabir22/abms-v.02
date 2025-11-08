import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import db from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigration() {
  console.log('Starting role_permissions table migration...');
  
  try {
    // Read the SQL file
    const sqlPath = path.join(__dirname, '../sql/core/role_permissions.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    // Split into individual statements
    const statements = sql.split(';').filter(stmt => stmt.trim());

    // Begin transaction
    const connection = await db.getConnection();
    await connection.beginTransaction();

    try {
      // Execute each statement
      for (const statement of statements) {
        if (statement.trim()) {
          await connection.query(statement);
          console.log('Executed SQL statement successfully');
        }
      }

      // Commit transaction
      await connection.commit();
      console.log('Migration completed successfully!');

      // Get count of migrated permissions
      const [rows] = await connection.query('SELECT COUNT(*) as count FROM role_permissions');
      console.log(`Migrated ${rows[0].count} role permissions`);

    } catch (error) {
      // Rollback on error
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    // Close the database connection
    await db.end();
  }
}

// Run the migration
runMigration();