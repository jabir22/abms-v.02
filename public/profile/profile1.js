const msg = document.getElementById('msg');

// 🔹 প্রোফাইল লোড
async function loadProfile() {
  try {
  const res = await fetch('/profile/info');
    if (!res.ok) throw new Error('প্রোফাইল লোড করা যায়নি');
    const data = await res.json();
    document.getElementById('name').value = data.name;
    document.getElementById('email').value = data.email;
  } catch (err) {
    msg.textContent = err.message;
    msg.style.color = 'red';
  }
}
loadProfile();

// 🔹 প্রোফাইল আপডেট
document.getElementById('profileForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  try {
    const res = await fetch('/profile/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ name, email }),
    });

    let data;
    try {
      data = await res.json();
    } catch (parseErr) {
      await res.text();
      throw new Error('Non-JSON response from server. Possibly redirected to login.');
    }

    if (!res.ok) throw new Error(data.message || 'Update failed');
    msg.textContent = data.message || 'আপডেট সফল';
    msg.style.color = 'green';
  } catch (err) {
    console.error('Profile update error:', err);
    msg.textContent = err.message || 'আপডেট হয়নি';
    msg.style.color = 'red';
  }
});

// 🔹 পাসওয়ার্ড পরিবর্তন
document.getElementById('passwordForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const oldPassword = document.getElementById('oldPassword').value;
  const newPassword = document.getElementById('newPassword').value;
  try {
    const res = await fetch('/profile/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ oldPassword, newPassword }),
    });

    let data;
    try {
      data = await res.json();
    } catch (parseErr) {
      await res.text();
      throw new Error('Non-JSON response from server. Possibly redirected to login.');
    }

    if (!res.ok) throw new Error(data.message || 'Password change failed');
    msg.textContent = data.message || 'পাসওয়ার্ড পরিবর্তন হয়েছে';
    msg.style.color = 'green';
  } catch (err) {
    console.error('Password change error:', err);
    msg.textContent = err.message || 'পাসওয়ার্ড পরিবর্তন হয়নি';
    msg.style.color = 'red';
  }
});
