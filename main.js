// 4️⃣ ADMIN PANEL
if (document.getElementById("add-pc-form")) {
  const addPCForm = document.getElementById("add-pc-form");
  addPCForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const pcId = document.getElementById("new-pc-id").value;
    const location = document.getElementById("new-pc-lab").value;
    try {
      const res = await fetch(`${API_URL}/pcs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pcId, location })
      });
      if (res.ok) {
        alert("PC added successfully!");
        addPCForm.reset();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to add PC");
      }
    } catch (err) {
      alert("Failed to add PC. Please try again later.");
    }
  });
}
// 3️⃣ REPORT FAULT
if (document.getElementById("report-form")) {
  const reportForm = document.getElementById("report-form");
  // Load PCs in select dropdown
  async function loadPCOptions() {
    try {
      const res = await fetch(`${API_URL}/pcs`);
      const pcs = await res.json();
      const pcSelect = document.getElementById('pc-select');
      pcSelect.innerHTML = '<option value="">-- Choose a PC --</option>';
      pcs.forEach(pc => {
        pcSelect.innerHTML += `<option value="${pc._id}">${pc.pcId} (${pc.location})</option>`;
      });
    } catch(err){ console.error(err); }
  }
  document.addEventListener('DOMContentLoaded', loadPCOptions);

  reportForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const pcId = document.getElementById("pc-select").value;
    const issueType = document.getElementById("issue-type").value;
    const description = document.getElementById("issue-desc").value;
    const reporter = document.getElementById("reporter-name").value;
    const contact = document.getElementById("contact").value;
    try {
      const res = await fetch(`${API_URL}/reports`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pcId, issueType, description, reporter, contact })
      });
      if (res.ok) {
        alert("Report submitted successfully!");
        reportForm.reset();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to submit report");
      }
    } catch (err) {
      alert("Failed to submit report. Please try again later.");
    }
  });
}
// 0️⃣ SIGNUP
const signupForm = document.getElementById("signup-form");
if (signupForm) {
  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = document.getElementById("username").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    try {
      const res = await fetch(`${API_URL}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password })
      });
      const data = await res.json();
      if (res.ok) {
  alert("Signup successful! Redirecting to dashboard...");
  window.location.href = "dashboard.html";
      } else {
        alert(data.message || "Signup failed");
      }
    } catch (err) {
      alert("Signup failed. Please try again later.");
    }
  });
}
// ------------------------------
// LabFix Frontend JS
// 2️⃣ DASHBOARD
if (document.querySelector('.page-title') && document.querySelector('.page-title').textContent.includes('Dashboard')) {
  async function loadDashboard() {
    try {
      const pcsRes = await fetch(`${API_URL}/pcs`);
      const pcs = await pcsRes.json();
      const reportsRes = await fetch(`${API_URL}/reports`);
      const reports = await reportsRes.json();

      document.getElementById('total-pcs').innerText = pcs.length;
      document.getElementById('working-pcs').innerText = pcs.filter(p => p.status==='working').length;
      document.getElementById('faulty-pcs').innerText = pcs.filter(p => p.status==='faulty').length;

      const recentReports = document.getElementById('recent-reports');
      recentReports.innerHTML = '';
      reports.slice(-5).reverse().forEach(r => {
        recentReports.innerHTML += `
          <div class="report-item">
            <div class="report-header">
              <span class="report-pc">${r.pcId}</span>
              <span class="report-date">${new Date(r.date || r.createdAt).toLocaleDateString()}</span>
            </div>
            <p class="report-desc">${r.description}</p>
            <span class="report-status ${r.status==='pending'?'status-pending': r.status==='in-progress'?'status-in-progress':'status-resolved'}">
              ${r.status.charAt(0).toUpperCase()+r.status.slice(1)}
            </span>
          </div>`;
      });
    } catch(err){ console.error(err); }
  }
    if (window.location.pathname.endsWith("dashboard.html")) {
      loadDashboard();
    }
}


// ------------------------------
// 3️⃣ REPORT FAULT PAGE
// ------------------------------
const reportForm = document.getElementById("report-form");
if (reportForm) {
  async function loadPCOptions() {
    try {
      const res = await fetch(`${API_URL}/pcs`);
      const pcs = await res.json();
      const pcSelect = document.getElementById("pc-select");
      pcSelect.innerHTML = "<option value=''>-- Choose a PC --</option>" + pcs.map(p => `<option value="${p._id}">${p.pcId} (${p.location})</option>`).join("");
    } catch (err) {
      console.error("PC load error:", err);
    }
  }

  loadPCOptions();

  reportForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const pcId = document.getElementById("pc-select").value;
    const issueType = document.getElementById("issue-type").value;
    const desc = document.getElementById("issue-desc").value;
    const name = document.getElementById("reporter-name").value;
    const contact = document.getElementById("contact").value;

    if (!pcId) return alert("Select a PC");

    try {
      const res = await fetch(`${API_URL}/reports`, {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({
          pcId, issueType, description: desc, reporter: name, contact
        })
      });
      if (res.ok) {
        alert("Report submitted successfully!");
        reportForm.reset();
      } else {
        alert("Failed to submit report");
      }
    } catch (err) {
      console.error(err);
      alert("Error submitting report");
    }
  });
}

// ------------------------------
// 4️⃣ PC STATUS PAGE
// ------------------------------
async function loadPCStatus() {
  const pcGrid = document.getElementById("pc-grid");
  if (!pcGrid) return;

  try {
    const res = await fetch(`${API_URL}/pcs`);
    const pcs = await res.json();
    pcGrid.innerHTML = pcs.map(p => `
      <div class="pc-card">
        <div class="pc-status ${p.status === "working" ? "status-working" : "status-faulty"}"></div>
        <div class="pc-info">
          <div class="pc-id">${p.pcId}</div>
          <div class="pc-location">${p.location}</div>
          <div class="pc-specs">${p.specs}</div>
          <span class="report-status status-${p.status === "working" ? "resolved" : "pending"}">${p.status === "working" ? "Working" : "Faulty"}</span>
        </div>
      </div>
    `).join("");
  } catch (err) {
    console.error("PC load error:", err);
  }
}

if (window.location.pathname.endsWith("pcs.html")) {
  loadPCStatus();
}

// ------------------------------
// 5️⃣ ADMIN PAGE
// ------------------------------
async function loadAdminReports() {
  const adminReportsDiv = document.getElementById("admin-reports");
  if (!adminReportsDiv) return;

  try {
    const res = await fetch(`${API_URL}/reports`);
    const reports = await res.json();
    adminReportsDiv.innerHTML = reports.map(r => `
      <div class="report-item">
        <div class="report-header">
          <span class="report-pc">${r.pcId} (${r.pcLocation})</span>
          <span class="report-date">${new Date(r.date).toLocaleDateString()}</span>
        </div>
        <p class="report-desc">${r.description}</p>
        <div class="admin-actions">
          <button class="btn" onclick="updateReport('${r._id}','in-progress')">Mark In Progress</button>
          <button class="btn btn-success" onclick="updateReport('${r._id}','resolved')">Mark Resolved</button>
          <button class="btn btn-danger" onclick="deleteReport('${r._id}')">Delete</button>
        </div>
      </div>
    `).join("");

  } catch (err) {
    console.error(err);
  }
}

async function updateReport(id, status) {
  try {
    const res = await fetch(`${API_URL}/reports/${id}`, {
      method: "PATCH",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({status})
    });
    if (res.ok) loadAdminReports();
  } catch (err) { console.error(err); }
}

async function deleteReport(id) {
  if (!confirm("Are you sure?")) return;
  try {
    const res = await fetch(`${API_URL}/reports/${id}`, {method:"DELETE"});
    if (res.ok) loadAdminReports();
  } catch (err) { console.error(err); }
}

const addPCForm = document.getElementById("add-pc-form");
if (addPCForm) {
  addPCForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const pcId = document.getElementById("new-pc-id").value;
    const location = document.getElementById("new-pc-location").value;
    const specs = document.getElementById("new-pc-specs").value;

    try {
      const res = await fetch(`${API_URL}/pcs`, {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({pcId, location, specs, status:"working"})
      });
      if (res.ok) {
        alert("PC added successfully!");
        addPCForm.reset();
      } else alert("Failed to add PC");
    } catch(err) { console.error(err); }
  });
}

if (window.location.pathname.endsWith("admin.html")) {
  loadAdminReports();
}

// ------------------------------
// LOGOUT
// ------------------------------
const logoutBtn = document.getElementById("logout-btn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", (e)=>{
    e.preventDefault();
  window.location.href = "dashboard.html";
  });
}

;
