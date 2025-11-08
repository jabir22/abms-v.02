-- Create role_permissions table
CREATE TABLE IF NOT EXISTS role_permissions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    role_id INT NOT NULL,
    permission_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    tenant_id INT NOT NULL,
    INDEX idx_role_id (role_id),
    INDEX idx_tenant_id (tenant_id),
    UNIQUE KEY uk_role_permission (role_id, permission_name),
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_name) REFERENCES permissions_catalog(name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Migrate existing permissions from roles.permissions JSON to role_permissions table
INSERT IGNORE INTO role_permissions (role_id, permission_name, tenant_id)
SELECT
    r.id AS role_id,
    p.permission_name,
    r.tenant_id
FROM
    roles r
    JOIN JSON_TABLE(
        CASE
            WHEN JSON_VALID(r.permissions) AND JSON_TYPE(r.permissions) = 'ARRAY' THEN r.permissions
            WHEN JSON_VALID(r.permissions) AND JSON_TYPE(r.permissions) = 'STRING' THEN JSON_ARRAY(r.permissions)
            ELSE JSON_ARRAY()
        END,
        '$[*]' COLUMNS (
            permission_name VARCHAR(100) PATH '$'
        )
    ) AS p
WHERE
    r.deleted_at IS NULL;
-- Clean up roles.permissions column after migration
UPDATE roles SET permissions = NULL WHERE permissions IS NOT NULL;
