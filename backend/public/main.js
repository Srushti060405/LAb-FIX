// 7️ DASHBOARD PAGE: Show static total PCs, dynamic working/faulty PCs, and recent reports
if (window.location.pathname.endsWith("dashboard.html")) {
	document.addEventListener('DOMContentLoaded', async () => {
		document.getElementById('total-pcs').textContent = '100';
		try {
			const res = await fetch('/api/pcs');
			const pcs = await res.json();
			let working = 0, faulty = 0;
			pcs.forEach(pc => {
				if (pc.status === 'working') working++;
				else if (pc.status === 'faulty') faulty++;
			});
			document.getElementById('working-pcs').textContent = working;
			document.getElementById('faulty-pcs').textContent = faulty;
		} catch (err) {
			document.getElementById('working-pcs').textContent = '-';
			document.getElementById('faulty-pcs').textContent = '-';
		}

		// Fetch and show recent reports
		try {
			const res = await fetch('/api/reports');
			const reports = await res.json();
			const recentDiv = document.getElementById('recent-reports');
			if (reports.length === 0) {
				recentDiv.innerHTML = '<p>No reports yet.</p>';
			} else {
							recentDiv.innerHTML = '<ul style="padding-left:18px;">' + reports.slice(-5).reverse().map(r =>
								`<li><b>${r.pcLocation}</b> - ${r.issueType} - <span style="color:#c00">${r.description}</span> <span style="color:#333;font-size:13px;">by ${r.reporter}</span></li>`
							).join('') + '</ul>';
			}
		} catch (err) {
			// ignore
		}
	});
}
// 4️⃣ ADMIN PAGE HANDLER
if (window.location.pathname.endsWith("admin.html")) {
	document.addEventListener('DOMContentLoaded', () => {
		const addPcForm = document.getElementById('add-pc-form');
		if (addPcForm) {
			addPcForm.addEventListener('submit', async (e) => {
				e.preventDefault();
				const pcId = document.getElementById('new-pc-id').value;
				const location = document.getElementById('new-pc-location').value;
				const specs = document.getElementById('new-pc-specs').value;
				try {
					const res = await fetch('/api/pcs', {
						method: 'POST',
						headers: { 'Content-Type': 'application/json' },
						body: JSON.stringify({ pcId, location, specs })
					});
					if (res.ok) {
						alert('PC added successfully!');
						addPcForm.reset();
					} else {
						alert('Failed to add PC');
					}
				} catch (err) {
					alert('Failed to add PC');
				}
			});
		}
	});
}
// 5️⃣ PC STATUS PAGE: Show all PCs, highlight faulty, and show recent faults
if (window.location.pathname.endsWith("pcs.html")) {
	document.addEventListener('DOMContentLoaded', async () => {
		try {
			const res = await fetch("/api/pcs");
			const pcs = await res.json();
			const tbody = document.querySelector('#pcs-table tbody');
			tbody.innerHTML = '';
			pcs.forEach(pc => {
				tbody.innerHTML += `
					<tr${pc.status === 'faulty' ? ' style="background:#ffeaea"' : ''}>
						<td>${pc.pcId}</td>
						<td>${pc.lab || pc.location || ''}</td>
						<td><span class="report-status status-${pc.status}">${pc.status.charAt(0).toUpperCase() + pc.status.slice(1)}</span></td>
						<td>${pc.specs || ''}</td>
					</tr>
				`;
			});
		} catch (err) {
			alert('Failed to load PC status');
		}
	});
}
// 1️⃣ SIGNUP PAGE HANDLER
if (window.location.pathname.endsWith("signup.html")) {
	document.addEventListener('DOMContentLoaded', () => {
		const signupForm = document.getElementById('signup-form');
		if (signupForm) {
			signupForm.addEventListener('submit', async (e) => {
				e.preventDefault();
				const username = document.getElementById('username').value;
				const email = document.getElementById('email').value;
				const password = document.getElementById('password').value;
				const role = document.getElementById('role').value;
				try {
					const res = await fetch('/api/auth/signup', {
						method: 'POST',
						headers: { 'Content-Type': 'application/json' },
						body: JSON.stringify({ username, email, password, role })
					});
					if (res.ok) {
						window.location.href = 'dashboard.html';
					} else {
						const data = await res.json();
						alert(data.message || 'Signup failed');
						if (data.message && (data.message.includes('exists') || data.message.includes('exist'))) {
							window.location.href = 'login.html';
						}
					}
				} catch (err) {
					alert('Signup failed');
				}
			});
		}
	});
}

// 2️⃣ LOGIN PAGE HANDLER
if (window.location.pathname.endsWith("login.html")) {
	document.addEventListener('DOMContentLoaded', () => {
		const loginForm = document.getElementById('login-form');
		if (loginForm) {
			loginForm.addEventListener('submit', async (e) => {
				e.preventDefault();
				const username = document.getElementById('username').value;
				const password = document.getElementById('password').value;
				try {
					const res = await fetch('/api/auth/login', {
						method: 'POST',
						headers: { 'Content-Type': 'application/json' },
						body: JSON.stringify({ username, password })
					});
					if (res.ok) {
						window.location.href = 'dashboard.html';
					} else {
						const data = await res.json();
						alert(data.message || 'Login failed');
					}
				} catch (err) {
					alert('Login failed');
				}
			});
		}
	});
}

// 3️⃣ REPORT PAGE: Only handle form submit (static PC dropdown)
if (window.location.pathname.endsWith("report.html")) {
	document.addEventListener('DOMContentLoaded', () => {
		const reportForm = document.getElementById('report-form');
		if (reportForm) {
			reportForm.addEventListener('submit', async (e) => {
				e.preventDefault();
				const pcLocation = document.getElementById('floor-lab-select').value;
				const issueType = document.getElementById('issue-type').value;
				const description = document.getElementById('issue-desc').value;
				const reporter = document.getElementById('reporter-name').value;
				const contact = document.getElementById('contact').value;
				try {
					const res = await fetch('/api/reports', {
						method: 'POST',
						headers: { 'Content-Type': 'application/json' },
						body: JSON.stringify({ pcLocation, issueType, description, reporter, contact })
					});
					if (res.ok) {
						alert('Your report has been recorded successfully.');
						reportForm.reset();
						setTimeout(() => { window.location.href = 'pcs.html'; }, 1000);
					} else {
						const data = await res.json();
						alert(data.error || 'Failed to submit report');
					}
				} catch (err) {
					alert('Failed to submit report');
				}
			});
		}
	});
}
