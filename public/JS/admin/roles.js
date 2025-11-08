/* Roles management frontend
   - Initializes DataTable
   - Renders permissions grid
   - Handles create/edit/delete via /admin/roles API
*/

let roles = [];
let currentRoleId = null;
let rolesTable = null;

const PERMISSIONS = {
  view_profile: 'view_profile',
  edit_profile: 'edit_profile',
  view_all_profiles: 'view_all_profiles',
  create_role: 'create_role',
  edit_role: 'edit_role',
  delete_role: 'delete_role',
  assign_role: 'assign_role',
  create_user: 'create_user',
  edit_user: 'edit_user',
  delete_user: 'delete_user',
  view_users: 'view_users',
  assign_permission: 'assign_permission',
  manage_settings: 'manage_settings',
  view_reports: 'view_reports',
  export_data: 'export_data',
  manage_content: 'manage_content',
  view_logs: 'view_logs',
  manage_system: 'manage_system'
};

const PERMISSION_LABELS = {
  view_profile: 'প্রোফাইল দেখা',
  edit_profile: 'প্রোফাইল এডিট',
  view_all_profiles: 'সকল প্রোফাইল দেখা',
  create_role: 'রোল তৈরি',
  edit_role: 'রোল এডিট',
  delete_role: 'রোল ডিলিট',
  assign_role: 'রোল অ্যাসাইন',
  create_user: 'ইউজার তৈরি',
  edit_user: 'ইউজার এডিট',
  delete_user: 'ইউজার ডিলিট',
  view_users: 'ইউজার লিস্ট দেখা',
  assign_permission: 'পারমিশন দেওয়া',
  manage_settings: 'সেটিংস পরিবর্তন',
  view_reports: 'রিপোর্ট দেখা',
  export_data: 'ডেটা এক্সপোর্ট',
  manage_content: 'কন্টেন্ট ম্যানেজ',
  view_logs: 'লগ দেখা',
  manage_system: 'সিস্টেম ম্যানেজ'
};

function initPermissionsGrid() {
  const grid = document.getElementById('permissionsGrid');
  if (!grid) return;
  grid.innerHTML = '';

  Object.values(PERMISSIONS).forEach(value => {
    const item = document.createElement('div');
    item.className = 'permission-item';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `perm_${value}`;
    checkbox.value = value;

    const label = document.createElement('label');
    label.htmlFor = `perm_${value}`;
    label.textContent = PERMISSION_LABELS[value] || value;

    item.appendChild(checkbox);
    item.appendChild(label);
    grid.appendChild(item);
  });
}

function formatPermissions(permissions) {
  if (!permissions) return '-';
  try {
    const perms = typeof permissions === 'string' ? JSON.parse(permissions) : permissions;
    return perms.map(p => PERMISSION_LABELS[p] || p).join(', ');
  } catch (err) {
    console.error('Error parsing permissions:', err);
    return '-';
  }
}

function initDataTable() {
  if (!document.getElementById('rolesTable')) return;

  rolesTable = $('#rolesTable').DataTable({
    ajax: {
      url: '/admin/roles/data',
      dataSrc: function(json) {
        roles = json || [];
        return json;
      }
    },
    columns: [
      { data: 'name' },
      { data: 'description' },
      { data: 'created_at', render: d => d ? moment(d).format('DD/MM/YYYY HH:mm') : '-' },
      { data: 'updated_at', render: d => d ? moment(d).format('DD/MM/YYYY HH:mm') : '-' },
      { data: null, orderable: false, render: function(row) {
          return `
            <div class="action-buttons">
              <button class="edit-btn" data-id="${row.id}"><i class="fas fa-edit"></i></button>
              <button class="delete-btn" data-id="${row.id}"><i class="fas fa-trash-alt"></i></button>
            </div>`;
        }
      }
    ],
    order: [[2, 'desc']]
  });

  // Row action handlers (delegated)
  $('#rolesTable tbody').on('click', 'button.edit-btn', function() {
    const id = $(this).data('id');
    openRoleModal(id);
  });

  $('#rolesTable tbody').on('click', 'button.delete-btn', function() {
    const id = $(this).data('id');
    showDeleteModal(id);
  });
}

function refreshTable() {
  if (rolesTable) rolesTable.ajax.reload(null, false);
}

// Modal elements
const roleModal = typeof document !== 'undefined' ? document.getElementById('roleModal') : null;
const deleteModal = typeof document !== 'undefined' ? document.getElementById('deleteModal') : null;

function openRoleModal(roleId = null) {
  currentRoleId = roleId;
  console.log('openRoleModal', roleId);
  const titleEl = document.querySelector('.modal-title');

  if (roleId) {
    const role = roles.find(r => r.id === roleId);
    if (!role) return;
    if (titleEl) titleEl.textContent = 'রোল এডিট';
    const nameEl = document.getElementById('roleName');
    const slugEl = document.getElementById('roleSlug');
    const descEl = document.getElementById('roleDescription');
    if (nameEl) nameEl.value = role.name || '';
    if (slugEl) slugEl.value = role.slug || '';
    if (descEl) descEl.value = role.description || '';

    const permissions = typeof role.permissions === 'string' ? JSON.parse(role.permissions) : (role.permissions || []);
    Object.values(PERMISSIONS).forEach(perm => {
      const el = document.getElementById(`perm_${perm}`);
      if (el) el.checked = permissions.includes(perm);
    });
  } else {
    if (titleEl) titleEl.textContent = 'নতুন রোল';
    const form = document.getElementById('roleForm');
    if (form) form.reset();
  }

  if (roleModal) roleModal.style.display = 'block';
}

function closeRoleModal() {
  if (roleModal) roleModal.style.display = 'none';
  const form = document.getElementById('roleForm');
  if (form) form.reset();
  currentRoleId = null;
}

function showDeleteModal(roleId) {
  currentRoleId = roleId;
  if (deleteModal) deleteModal.style.display = 'block';
}

function closeDeleteModal() {
  if (deleteModal) deleteModal.style.display = 'none';
  currentRoleId = null;
}

async function saveRole() {
  console.log('saveRole clicked, currentRoleId=', currentRoleId);
  const nameEl = document.getElementById('roleName');
  const slugEl = document.getElementById('roleSlug');
  const descEl = document.getElementById('roleDescription');
  const name = nameEl ? nameEl.value.trim() : '';
  const slug = slugEl ? slugEl.value.trim() : '';
  const description = descEl ? descEl.value.trim() : '';

  if (!name || !slug) {
    showToast('নাম এবং স্লাগ পূরণ করুন', 'error');
    return;
  }

  const permissions = [];
  Object.values(PERMISSIONS).forEach(perm => {
    const el = document.getElementById(`perm_${perm}`);
    if (el && el.checked) permissions.push(perm);
  });

  const payload = { name, slug, description, permissions };
  const url = currentRoleId ? `/admin/roles/${currentRoleId}` : '/admin/roles';

  try {
    const res = await fetch(url, {
      method: currentRoleId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const contentType = res.headers.get('content-type') || '';
    let data;
    if (contentType.includes('application/json')) {
      data = await res.json();
    } else {
      const text = await res.text();
      console.warn('Non-JSON response from server:', res.status, text);
      try {
        data = JSON.parse(text);
      } catch (e) {
        showToast('সার্ভার রেসপন্স অচেনা ফরম্যাট: ' + res.status, 'error');
        return;
      }
    }
    if (data.success) {
      showToast(currentRoleId ? 'রোল আপডেট হয়েছে' : 'নতুন রোল তৈরি হয়েছে', 'success');
      closeRoleModal();
      refreshTable();
    } else {
      showToast(data.message || 'রোল সেভ করতে সমস্যা হয়েছে', 'error');
    }
  } catch (err) {
    console.error(err);
    showToast('রোল সেভ করতে সমস্যা হয়েছে', 'error');
  }
}

async function confirmDelete() {
  if (!currentRoleId) return;
  try {
    const res = await fetch(`/admin/roles/${currentRoleId}`, { method: 'DELETE' });
    const contentType = res.headers.get('content-type') || '';
    let data;
    if (contentType.includes('application/json')) data = await res.json();
    else {
      const text = await res.text();
      console.warn('Non-JSON response from server (delete):', res.status, text);
      try { data = JSON.parse(text); } catch (e) { showToast('সার্ভার রেসপন্স অচেনা ফরম্যাট: ' + res.status, 'error'); return; }
    }
    if (data.success) {
      showToast('রোল ডিলিট হয়েছে', 'success');
      closeDeleteModal();
      refreshTable();
    } else {
      showToast(data.message || 'রোল ডিলিট করতে সমস্যা হয়েছে', 'error');
    }
  } catch (err) {
    console.error(err);
    showToast('রোল ডিলিট করতে সমস্যা হয়েছে', 'error');
  }
}

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 100);
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 3000);
}

// Wire UI when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  initPermissionsGrid();
  initDataTable();

  // buttons
  const saveBtn = document.getElementById('saveRole');
  if (saveBtn) saveBtn.addEventListener('click', saveRole);

  const confirmDeleteBtn = document.querySelector('#deleteModal .btn-danger');
  if (confirmDeleteBtn) confirmDeleteBtn.addEventListener('click', confirmDelete);

  // close when clicking outside
  window.addEventListener('click', (e) => {
    if (e.target === roleModal) closeRoleModal();
    if (e.target === deleteModal) closeDeleteModal();
  });

  // slug auto-generate
  const roleNameEl = document.getElementById('roleName');
  const roleSlugEl = document.getElementById('roleSlug');
  if (roleNameEl && roleSlugEl) {
    roleNameEl.addEventListener('input', (e) => {
      const slug = e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      roleSlugEl.value = slug;
    });
  }
});