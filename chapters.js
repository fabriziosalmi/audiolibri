// Chapter buttons on the static audiobook pages (generate_pages.py): a click
// plays that chapter in the page's player and names it above the list.
// The chapter travels in data- attributes, read as plain text, so a title with
// an apostrophe works, and no inline handler is needed under the site's CSP.
document.addEventListener('click', function (event) {
  const button = event.target.closest('[data-chapter-src]');
  if (!button) return;
  const player = document.getElementById('audio-player-static');
  if (player) {
    player.src = button.getAttribute('data-chapter-src');
    player.play().catch(function () {
      // autoplay blocked: the chapter stays loaded and the user presses play
    });
  }
  const heading = document.getElementById('active-chapter-title');
  if (heading) {
    heading.textContent = 'Ora in riproduzione: ' + button.getAttribute('data-chapter-title');
  }
});
