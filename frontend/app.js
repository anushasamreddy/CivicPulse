
const API_URL = "/api/auth";

async function readApiResponse(response) {
  const text = await response.text();
  if (!text) {
    throw new Error(`The server returned an empty response (HTTP ${response.status}). Check the Spring Boot terminal for errors.`);
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`The server returned an unexpected response (HTTP ${response.status}). Check that the Spring Boot backend is running and inspect its terminal output.`);
  }
}

// Main authentication cards
const loginCard = document.getElementById("loginCard");
const registerCard = document.getElementById("registerCard");
const roleCard = document.getElementById("roleCard");

// Forms and messages
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const loginMessage = document.getElementById("loginMessage");
const registerMessage = document.getElementById("registerMessage");

// Selected role for login
let selectedRole = "CITIZEN";

window.getCivicPulseSelectedRole = () => selectedRole;

// Get the selected registration role
function getRegistrationRole() {
  const selected = document.querySelector(
    'input[name="registerRole"]:checked'
  );

  return selected ? selected.value : "CITIZEN";
}

// Update registration heading
function updateRegistrationHeading() {
  const role = getRegistrationRole();

  const headings = {
    CITIZEN: [
      "Create Citizen Account",
      "Join CivicPulse and make your voice heard."
    ],
    OFFICER: [
      "Create Officer Account",
      "Register to manage community issues."
    ],
    ADMIN: [
      "Create Admin Account",
      "Register an administrator account."
    ],
    DEPARTMENT_AUTHORITY: [
      "Create Department Authority Account",
      "Manage complaints and assign officers in your department."
    ]
  };

  document.getElementById("registerHeading").textContent =
    headings[role][0];

  document.getElementById("registerDescription").textContent =
    headings[role][1];
  const deptWrap = document.getElementById("officerDepartmentWrap");
  if (deptWrap) deptWrap.hidden = role !== "OFFICER";
  const authorityWrap = document.getElementById("authorityDepartmentWrap");
  if (authorityWrap) authorityWrap.hidden = role !== "DEPARTMENT_AUTHORITY";
}

// Show role selection, login, or registration
function showAuthForm(view) {
  roleCard.hidden = view !== "roles";
  loginCard.hidden = view !== "login";
  registerCard.hidden = view !== "register";

  const registerPrompt = document.getElementById("registerPrompt");

  if (registerPrompt) {
    // Show account creation for every login role
    registerPrompt.hidden = view !== "login";
  }

  document.getElementById("auth").scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

// Select Citizen, Officer, or Admin for login
document.querySelectorAll("[data-role]").forEach((button) => {
  button.addEventListener("click", () => {
    selectedRole = button.dataset.role;

    const headings = {
      CITIZEN: [
        "Citizen Login",
        "Log in to report and track community issues."
      ],
      OFFICER: [
        "Officer Login",
        "Log in to manage your department's issues."
      ],
      ADMIN: [
        "Admin Login",
        "Log in to manage CivicPulse."
      ],
      DEPARTMENT_AUTHORITY: [
        "Department Authority Login",
        "Log in to manage your department queue and assign officers."
      ]
    };

    document.getElementById("loginHeading").textContent =
      headings[selectedRole][0];

    document.getElementById("loginDescription").textContent =
      headings[selectedRole][1];

    loginForm.reset();
    loginMessage.textContent = "";

    showAuthForm("login");
    document.getElementById("loginEmail").focus();
  });
});

// Back to role selection
document.getElementById("backToRoles").addEventListener("click", () => {
  loginForm.reset();
  loginMessage.textContent = "";
  showAuthForm("roles");
});

// Open registration from any login role
document.getElementById("showRegister").addEventListener("click", (event) => {
  event.preventDefault();

  // Default registration role to the currently selected login role
  const roleRadio = document.querySelector(
    `input[name="registerRole"][value="${selectedRole}"]`
  );

  if (roleRadio) {
    roleRadio.checked = true;
  }

  registerForm.reset();

  // Reset to the role the user selected before opening registration
  const selectedRadio = document.querySelector(
    `input[name="registerRole"][value="${selectedRole}"]`
  );

  if (selectedRadio) {
    selectedRadio.checked = true;
  }

  registerMessage.textContent = "";
  updateRegistrationHeading();
  showAuthForm("register");
});

// Update heading when registration role changes
document.querySelectorAll('input[name="registerRole"]').forEach((radio) => {
  radio.addEventListener("change", updateRegistrationHeading);
});

// Return to login from registration
document.getElementById("showLogin").addEventListener("click", (event) => {
  event.preventDefault();

  selectedRole = getRegistrationRole();

  const headings = {
    CITIZEN: [
      "Citizen Login",
      "Log in to report and track community issues."
    ],
    OFFICER: [
      "Officer Login",
      "Log in to manage your department's issues."
    ],
    ADMIN: [
      "Admin Login",
      "Log in to manage CivicPulse."
    ]
  };

  document.getElementById("loginHeading").textContent =
    headings[selectedRole][0];

  document.getElementById("loginDescription").textContent =
    headings[selectedRole][1];

  loginMessage.textContent = "";
  showAuthForm("login");
});

// Navbar Login
document.getElementById("navLogin").addEventListener("click", (event) => {
  event.preventDefault();
  loginMessage.textContent = "";
  showAuthForm("roles");
});

// Navbar Get Started
document.getElementById("navRegister").addEventListener("click", (event) => {
  event.preventDefault();

  selectedRole = "CITIZEN";
  registerForm.reset();
  document.querySelector(
    'input[name="registerRole"][value="CITIZEN"]'
  ).checked = true;

  registerMessage.textContent = "";
  updateRegistrationHeading();
  showAuthForm("register");
});

// Hero Report an Issue button
document.getElementById("heroReportIssue").addEventListener(
  "click",
  (event) => {
    event.preventDefault();

    selectedRole = "CITIZEN";
    registerForm.reset();
    document.querySelector(
      'input[name="registerRole"][value="CITIZEN"]'
    ).checked = true;

    registerMessage.textContent = "";
    updateRegistrationHeading();
    showAuthForm("register");
  }
);

// Register an account
registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const button = document.getElementById("registerButton");
  const role = getRegistrationRole();

  const data = {
    full_name: document.getElementById("fullName").value.trim(),
    email: document.getElementById("registerEmail").value.trim(),
    phone: document.getElementById("registerPhone").value.trim(),
    password: document.getElementById("registerPassword").value,
    role: role,
    department: role === "DEPARTMENT_AUTHORITY"
      ? (document.getElementById("authorityDepartment")?.value || "")
      : (document.getElementById("officerDepartment")?.value || "")
  };

  if (!["CITIZEN", "OFFICER", "ADMIN", "DEPARTMENT_AUTHORITY"].includes(data.role)) {
    registerMessage.textContent = "Please select a valid role.";
    return;
  }

  if ((data.role === "OFFICER" || data.role === "DEPARTMENT_AUTHORITY") && !data.department) {
    registerMessage.textContent = data.role === "OFFICER" ? "Please choose your officer department." : "Please choose the department you will manage.";
    return;
  }

  if (!/^[0-9]{10}$/.test(data.phone)) {
    registerMessage.textContent =
      "Please enter a valid 10-digit phone number.";
    return;
  }

  if (data.password.length < 8) {
    registerMessage.textContent =
      "Password must contain at least 8 characters.";
    return;
  }

  button.disabled = true;
  registerMessage.textContent = "Creating your account...";

  try {
    const response = await fetch(`${API_URL}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    });

    const result = await readApiResponse(response);

    if (!response.ok) {
      throw new Error(result.message || "Registration failed.");
    }

    // Reset the registration form
    registerForm.reset();

    // Keep the newly registered role selected for login
    selectedRole = role;

    const headings = {
      CITIZEN: [
        "Citizen Login",
        "Log in to report and track community issues."
      ],
      OFFICER: [
        "Officer Login",
        "Log in to manage your department's issues."
      ],
      ADMIN: [
        "Admin Login",
        "Log in to manage CivicPulse."
      ],
      DEPARTMENT_AUTHORITY: [
        "Department Authority Login",
        "Log in to manage your department queue and assign officers."
      ]
    };

    document.getElementById("loginHeading").textContent =
      headings[selectedRole][0];

    document.getElementById("loginDescription").textContent =
      headings[selectedRole][1];

    showAuthForm("login");

    loginMessage.textContent =
      `${role.charAt(0) + role.slice(1).toLowerCase()} account created successfully! Please log in.`;

  } catch (error) {
    registerMessage.textContent =
      error.message || "Unable to connect to the server.";
  } finally {
    button.disabled = false;
  }
});

// Login for Citizen, Officer, and Admin
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const button = document.getElementById("loginButton");

  const data = {
    email: document.getElementById("loginEmail").value.trim(),
    password: document.getElementById("loginPassword").value
  };

  button.disabled = true;
  loginMessage.textContent = "Logging in...";

  try {
    const response = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    });

    const result = await readApiResponse(response);

    if (!response.ok) {
      throw new Error(result.message || "Login failed.");
    }

    const user = result.user;

    if (!user || !result.token) {
      throw new Error(
        "The server response is missing user information or token."
      );
    }

    // Ensure the account role matches the selected login
    if (user.role !== selectedRole) {
      loginMessage.textContent =
        `This account has the role ${user.role || "UNKNOWN"}. ` +
        `You selected ${selectedRole}. Please choose the correct login.`;
      return;
    }

    // Save authenticated session
    sessionStorage.setItem("civicpulseToken", result.token);
    sessionStorage.setItem("civicpulseUser", JSON.stringify(user));

    const dashboards = {
      CITIZEN: "dashboard.html",
      OFFICER: "officer-dashboard.html",
      ADMIN: "admin-dashboard.html",
      DEPARTMENT_AUTHORITY: "department-dashboard.html"
    };

    const destination = dashboards[user.role];

    if (!destination) {
      throw new Error("Unrecognized account role.");
    }

    const dashboardURL = new URL(destination, window.location.href);
    window.location.assign(dashboardURL.href);

  } catch (error) {
    loginMessage.textContent =
      error.message || "Unable to connect to the server.";
  } finally {
    button.disabled = false;
  }
});

// Initially show the available role options
showAuthForm("roles");
