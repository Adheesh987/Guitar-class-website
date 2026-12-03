/* Stops other websites from showing this site inside a hidden frame (clickjacking).
   Hosts that send security headers (Netlify, Cloudflare) already block this; this covers GitHub Pages. */
if (window.top !== window.self) { document.documentElement.style.display = 'none'; try { window.top.location = window.self.location.href; } catch (e) {} }
