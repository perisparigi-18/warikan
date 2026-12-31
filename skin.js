// Sets the chosen colours before the page draws, so it doesn't flash.
try { document.documentElement.dataset.skin = localStorage.getItem('skin') || 'coral'; } catch { document.documentElement.dataset.skin = 'coral'; }
