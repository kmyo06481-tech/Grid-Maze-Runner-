
document.addEventListener('DOMContentLoaded', () => {
  const navLinks = document.querySelectorAll('.nav-link');

  navLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetId = link.getAttribute('href');

      if (!targetId || !targetId.startsWith('#')) {
        return;
      }

      const target = document.querySelector(targetId);

      if (!target) {
        return;
      }

      event.preventDefault();

      // Scroll to target section
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });

      // Synchronize navigation and game mode
      const selectedMode = targetId === '#daily'
        ? 'daily'
        : 'practice';

      if (typeof window.syncGameMode === 'function') {
        window.syncGameMode(selectedMode);
      }
    });
  });
});
