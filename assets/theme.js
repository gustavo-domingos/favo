// Applies the saved theme before the first paint, so a dark page never flashes light.
try {
  var savedTheme = localStorage.getItem('favo.theme');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    document.documentElement.dataset.theme = savedTheme;
  }
} catch (error) {
  // Storage blocked (private window): the system theme applies.
}
