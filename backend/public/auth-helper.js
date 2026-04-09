//  DASHBOARD PAGE HANDLER
if (window.location.pathname.endsWith("dashboard.html")) {
	document.addEventListener('DOMContentLoaded', async () => {
		// Check login status
		try {
			const resAuth = await fetch('/api/auth/me');
			if (resAuth.status === 401) {
				window.location.href = 'login.html';
				return;
			}
			// TODO: Fetch and display dashboard data
		} catch (err) {
			window.location.href = 'login.html';
		}
	});
}

//  PC STATUS PAGE LOGIN CHECK
if (window.location.pathname.endsWith("pcs.html")) {
	document.addEventListener('DOMContentLoaded', async () => {
		try {
			const resAuth = await fetch('/api/auth/me');
			if (resAuth.status === 401) {
				window.location.href = 'login.html';
				return;
			}
			// ...existing code to fetch and display PCs...
		} catch (err) {
			window.location.href = 'login.html';
		}
	});
}

// LOGOUT HANDLER
// Handles logout link in nav

document.addEventListener('DOMContentLoaded', () => {
	const logoutLink = document.querySelector('a[href="login.html"]');
	if (logoutLink) {
		logoutLink.addEventListener('click', async (e) => {
			e.preventDefault();
			await fetch('/api/auth/logout', { method: 'POST' });
			window.location.href = 'login.html';
		});
	}
});
