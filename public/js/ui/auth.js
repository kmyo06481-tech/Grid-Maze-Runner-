
document.addEventListener('DOMContentLoaded', () => {
  const overlay = document.getElementById('auth-overlay');
  const closeButton = document.getElementById('auth-close');
  const openButton = document.getElementById('open-login-button');
  const logoutButton = document.getElementById('logout-button');

  const authHeader = document.getElementById('auth-header');
  const userHeader = document.getElementById('user-header');
  const usernameDisplay = document.getElementById('logged-in-username');

  const authForm = document.getElementById('auth-form');
  const usernameField = document.getElementById('username-field');
  const usernameInput = document.getElementById('auth-username');
  const emailInput = document.getElementById('auth-email');
  const passwordInput = document.getElementById('auth-password');

  const title = document.getElementById('auth-title');
  const eyebrow = document.getElementById('auth-eyebrow');
  const description = document.getElementById('auth-description');
  const submitButton = document.getElementById('auth-submit');
  const switchText = document.getElementById('auth-switch-text');
  const switchButton = document.getElementById('auth-switch-button');
  const message = document.getElementById('auth-message');

  let authMode = 'login';

  function showMessage(text, isError = true) {
    message.textContent = text;
    message.style.color = isError ? '#fca5a5' : '#6ee7b7';
  }

  function openModal(mode = 'login') {
    overlay.hidden = false;
    setAuthMode(mode);
  }

  function closeModal() {
    overlay.hidden = true;
    authForm.reset();
    showMessage('');
  }

  function setAuthMode(mode) {
    authMode = mode;

    const isRegister = mode === 'register';

    title.textContent = isRegister ? 'Create Account' : 'Login';
    eyebrow.textContent = isRegister ? 'JOIN THE RUN' : 'WELCOME BACK';

    description.textContent = isRegister
      ? 'Create an account to save your maze progress.'
      : 'Login to save your maze progress.';

    submitButton.textContent = isRegister ? 'Create Account' : 'Login';

    switchText.textContent = isRegister
      ? 'Already have an account?'
      : "Don't have an account?";

    switchButton.textContent = isRegister ? 'Login' : 'Register';

    usernameField.hidden = !isRegister;
    usernameInput.required = isRegister;

    passwordInput.autocomplete = isRegister
      ? 'new-password'
      : 'current-password';

    showMessage('');
  }

  function updateUserUI(user) {
    authHeader.hidden = Boolean(user);
    userHeader.hidden = !user;

    if (user) {
      usernameDisplay.textContent = user.username;
    } else {
      usernameDisplay.textContent = '';
    }
  }

  async function checkCurrentUser() {
    try {
      const response = await fetch('/api/auth/me', {
        credentials: 'same-origin'
      });

      if (!response.ok) {
        updateUserUI(null);
        return;
      }

      const data = await response.json();

      if (data.success && data.user) {
        updateUserUI(data.user);
      } else {
        updateUserUI(null);
      }
    } catch (error) {
      console.error('Session check failed:', error);
      updateUserUI(null);
    }
  }

  openButton.addEventListener('click', () => {
    openModal('login');
  });

  closeButton.addEventListener('click', closeModal);

  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) {
      closeModal();
    }
  });

  switchButton.addEventListener('click', () => {
    setAuthMode(authMode === 'login' ? 'register' : 'login');
  });

  authForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const isRegister = authMode === 'register';

    const requestBody = {
      email: emailInput.value.trim(),
      password: passwordInput.value
    };

    if (isRegister) {
      requestBody.username = usernameInput.value.trim();
    }

    submitButton.disabled = true;
    submitButton.textContent = 'Please wait...';
    showMessage('');

    try {
      const endpoint = isRegister
        ? '/api/auth/register'
        : '/api/auth/login';

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
        body: JSON.stringify(requestBody)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        showMessage(data.message || 'Something went wrong.');
        return;
      }

      if (isRegister) {
        authForm.reset();
        setAuthMode('login');
        showMessage('Account created successfully. Please login.', false);
        return;
      }

      updateUserUI(data.user);
      closeModal();

    } catch (error) {
      console.error('Authentication error:', error);
      showMessage('Unable to connect to the server. Please try again.');
    } finally {
      submitButton.disabled = false;
      submitButton.textContent =
        authMode === 'register' ? 'Create Account' : 'Login';
    }
  });

  logoutButton.addEventListener('click', async () => {
    logoutButton.disabled = true;

    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin'
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(data.message || 'Logout failed.');
        return;
      }

      updateUserUI(null);
      openModal('login');
      showMessage('You have logged out successfully.', false);

    } catch (error) {
      console.error('Logout error:', error);
      alert('Unable to connect to the server.');
    } finally {
      logoutButton.disabled = false;
    }
  });

  checkCurrentUser();

  console.log('Authentication UI initialized successfully.');
});
