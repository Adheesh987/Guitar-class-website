(async () => { const A = window.AGA; let p = null; if (A.configured) { try { if (await A.session()) p = await A.profile(); } catch (e) {} } A.header(null, p); A.footer(); })();
