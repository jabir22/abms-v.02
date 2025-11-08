const form = document.getElementById('signupForm');
const errorMsg = document.getElementById('errorMsg');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorMsg.textContent = '';

  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  try {
    const res = await fetch('/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ name, email, password })
    });

    if (res.ok) {
      const data = await res.json();
      window.location.href = data.redirect;
    } else {
      const text = await res.text();
      errorMsg.textContent = text;
    }
  } catch (err) {
    console.error(err);
    errorMsg.textContent = 'Server error';
  }
});
