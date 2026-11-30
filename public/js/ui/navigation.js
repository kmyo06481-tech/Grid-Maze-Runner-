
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

      const selectedMode = targetId === '#daily'
        ? 'daily'
        : 'practice';

      // Block completed Daily Challenge
      if (
        selectedMode === 'daily' &&
        window.dailyChallengeCompleted === true
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }

      event.preventDefault();

      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });

      // Update current game mode
      window.currentGameMode = selectedMode;

      if (typeof window.syncGameMode === 'function') {
        window.syncGameMode(selectedMode);
      }

      console.log('Current game mode:', window.currentGameMode);
    });
  });
});
