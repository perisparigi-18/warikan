// Sets the chosen colours before the page draws, so it doesn't flash.
try { document.documentElement.dataset.skin = localStorage.getItem('skin') || 'lilac'; } catch { document.documentElement.dataset.skin = 'lilac'; }
