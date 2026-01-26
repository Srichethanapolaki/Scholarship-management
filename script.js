let applications = JSON.parse(localStorage.getItem("applications")) || [];

let schemes = JSON.parse(localStorage.getItem("schemes")) || [
  { name: "Merit Scholarship", minMarks: 80, maxIncome: 200000, link: "https://scholarships.gov.in" },
  { name: "SC/ST Scholarship", minMarks: 60, maxIncome: 250000, link: "https://scholarships.gov.in" },
  { name: "Girl Child Scholarship", minMarks: 70, maxIncome: 300000, link: "https://scholarships.gov.in" }
];

// ================= LOGIN =================

function login() {
  const u = username.value.trim();
  const p = password.value.trim();

  if (u === "student" && p === "student123") {
    localStorage.setItem("role", "student");
    localStorage.setItem("username", u);
    window.location.href = "student.html";
    return;
  }

  if (u === "admin" && p === "admin123") {
    localStorage.setItem("role", "admin");
    localStorage.setItem("username", "Administrator");
    window.location.href = "dashboard.html";
    return;
  }

  alert("Invalid credentials");
}

function logout() {
  localStorage.removeItem("role");
  window.location.href = "index.html";
}

// ================= STUDENT =================

function addApplication() {
  const name = document.getElementById("name").value;
  const marks = parseInt(document.getElementById("marks").value);
  const income = parseInt(document.getElementById("income").value);
  const marksFile = document.getElementById("marksFile").files[0];
  const incomeFile = document.getElementById("incomeFile").files[0];

  if (!name || !marks || !income || !marksFile || !incomeFile) {
    alert("Fill all fields and upload documents");
    return;
  }

  const user = localStorage.getItem("username");

  applications.push({
    user, name, marks, income,
    marksFile: marksFile.name,
    incomeFile: incomeFile.name,
    status: "Pending"
  });

  localStorage.setItem("applications", JSON.stringify(applications));

  alert("Application submitted!");
  renderStudentApplications();
  suggestScholarship(marks, income);
}

function renderStudentApplications() {
  const table = document.getElementById("studentTable");
  if (!table) return;

  const user = localStorage.getItem("username");

  table.innerHTML = "";
  applications.filter(a => a.user === user).forEach(a => {
    table.innerHTML += `
      <tr>
        <td>${a.name}</td>
        <td>${a.marks}</td>
        <td>${a.income}</td>
        <td>${a.status}</td>
      </tr>
    `;
  });
}

// ================= STUDENT SCHEMES =================

function renderStudentSchemes() {
  const box = document.getElementById("studentSchemeList");
  if (!box) return;

  const marks = parseInt(document.getElementById("marks")?.value || 0);
  const income = parseInt(document.getElementById("income")?.value || 0);

  box.innerHTML = "";

  schemes.forEach(s => {
    const eligible = marks >= s.minMarks && income <= s.maxIncome;

    box.innerHTML += `
      <div style="padding:12px;border:1px solid #334155;margin:10px;border-radius:8px;">
        <b>${s.name}</b><br>
        <small>Min Marks: ${s.minMarks} | Max Income: ₹${s.maxIncome}</small><br>
        <b style="color:${eligible ? 'green' : 'red'}">
          ${eligible ? "Eligible" : "Not Eligible"}
        </b><br><br>
        <button onclick="window.open('${s.link}', '_blank')">Open Official Page</button>
      </div>
    `;
  });
}

function suggestScholarship(marks, income) {
  const eligible = schemes.filter(s => marks >= s.minMarks && income <= s.maxIncome);
  if (eligible.length === 0) {
    suggestionBox.innerText = "You are not eligible for any scheme.";
  } else {
    suggestionBox.innerText = "You are eligible for: " + eligible.map(e => e.name).join(", ");
  }
}

// ================= ADMIN =================

function addScheme() {
  const name = schemeName.value.trim();
  const minMarks = parseInt(document.getElementById("minMarks").value);
  const maxIncome = parseInt(document.getElementById("maxIncome").value);
  const link = schemeLink.value.trim();

  if (!name || !minMarks || !maxIncome || !link) {
    alert("Fill all fields");
    return;
  }

  schemes.push({ name, minMarks, maxIncome, link });
  localStorage.setItem("schemes", JSON.stringify(schemes));

  alert("Scheme added!");
  loadSchemes();
  loadAdminSchemes();
}

// ================= ADMIN VIEW =================

function loadSchemes() {
  const box = document.getElementById("schemeList");
  if (!box) return;

  box.innerHTML = "";

  schemes.forEach((s, i) => {
    box.innerHTML += `
      <div style="padding:12px;border:1px solid #334155;margin:10px;border-radius:8px;">
        <b>${s.name}</b><br>
        <small>Min Marks: ${s.minMarks} | Max Income: ₹${s.maxIncome}</small><br><br>
        <button onclick="selectScheme(${i})">View Eligible</button>
        <button onclick="window.open('${s.link}', '_blank')">Open Link</button>
      </div>
    `;
  });
}

function loadAdminSchemes() {
  const box = document.getElementById("adminSchemeList");
  if (!box) return;

  box.innerHTML = "";
  schemes.forEach(s => {
    box.innerHTML += `<div>${s.name}</div>`;
  });
}

function selectScheme(i) {
  const scheme = schemes[i];
  document.getElementById("selectedSchemeTitle").innerText = "Eligible Applicants for " + scheme.name;
  renderEligible(scheme);
}

function renderEligible(scheme) {
  const tbody = document.getElementById("tableBody");
  if (!tbody) return;

  tbody.innerHTML = "";

  applications.forEach((a, i) => {
    if (a.marks >= scheme.minMarks && a.income <= scheme.maxIncome) {
      tbody.innerHTML += `
        <tr>
          <td>${a.name}</td>
          <td>${a.marks}</td>
          <td>${a.income}</td>
          <td>${a.status}</td>
          <td>
            <button onclick="updateStatus(${i}, 'Approved')">Approve</button>
            <button onclick="updateStatus(${i}, 'Rejected')">Reject</button>
          </td>
          <td>${a.marksFile}<br>${a.incomeFile}</td>
        </tr>
      `;
    }
  });
}

function updateStatus(i, status) {
  applications[i].status = status;
  localStorage.setItem("applications", JSON.stringify(applications));
  alert("Status updated");
}

function renderAllApplications() {
  const table = document.getElementById("allAppsTable");
  if (!table) return;

  table.innerHTML = "";
  applications.forEach(a => {
    table.innerHTML += `
      <tr>
        <td>${a.name}</td>
        <td>${a.marks}</td>
        <td>${a.income}</td>
        <td>${a.status}</td>
      </tr>
    `;
  });
}

// ================= SIDEBAR =================

function showSection(section) {
  dashboardSection.style.display = "none";
  applicationsSection.style.display = "none";
  adminSection.style.display = "none";

  if (section === "dashboard") dashboardSection.style.display = "block";
  if (section === "applications") {
    applicationsSection.style.display = "block";
    renderAllApplications();
  }
  if (section === "admin") {
    adminSection.style.display = "block";
    loadAdminSchemes();
  }
}

// ================= AUTO LOAD =================

renderStudentApplications();
renderStudentSchemes();
loadSchemes();
loadAdminSchemes();
