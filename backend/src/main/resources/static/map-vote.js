
const API_BASE = "/api";

const token = () => sessionStorage.getItem("civicpulseToken");

const map = L.map("issueMap").setView([17.385, 78.4867], 12);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

const markerLayer = L.layerGroup().addTo(map);

let allIssues = [];

const list = document.getElementById("issueList");
const searchInput = document.getElementById("searchIssues");
const categoryFilter = document.getElementById("categoryFilter");
const statusFilter = document.getElementById("statusFilter");
const sortFilter = document.getElementById("sortFilter");

if (!token()) {
  window.location.replace("index.html");
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: `Bearer ${token()}`
    }
  });

  const text = await response.text();
  let result;

  try {
    result = JSON.parse(text);
  } catch {
    throw new Error("The server returned an unexpected response.");
  }

  if (response.status === 401) {
    sessionStorage.removeItem("civicpulseToken");
    sessionStorage.removeItem("civicpulseUser");
    window.location.replace("index.html");
    throw new Error("Please log in again.");
  }

  if (!response.ok) {
    throw new Error(result.message || "Request failed.");
  }

  return result;
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function statusLabel(status) {
  return String(status || "REPORTED")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, char => char.toUpperCase());
}

function statusClass(status) {
  return String(status || "")
    .toLowerCase()
    .replaceAll("_", "-");
}

function fillCategories() {
  const categories = [
    ...new Set(allIssues.map(issue => issue.category_name).filter(Boolean))
  ].sort();

  categoryFilter.innerHTML =
    '<option value="">All categories</option>';

  categories.forEach(category => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categoryFilter.appendChild(option);
  });
}

function updateStats() {
  document.getElementById("totalIssues").textContent = allIssues.length;

  document.getElementById("reportedIssues").textContent =
    allIssues.filter(issue => issue.status === "REPORTED").length;

  document.getElementById("progressIssues").textContent =
    allIssues.filter(issue =>
      ["ASSIGNED", "IN_PROGRESS"].includes(issue.status)
    ).length;

  document.getElementById("resolvedIssues").textContent =
    allIssues.filter(issue => issue.status === "RESOLVED").length;
}

function getFilteredIssues() {
  const search = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const status = statusFilter.value;

  const filtered = allIssues.filter(issue => {
    const searchable = [
      issue.title,
      issue.description,
      issue.location,
      issue.category_name
    ].join(" ").toLowerCase();

    return (
      (!search || searchable.includes(search)) &&
      (!category || issue.category_name === category) &&
      (!status || issue.status === status)
    );
  });

  if (sortFilter.value === "newest") {
    filtered.sort((a, b) => Number(b.issue_id) - Number(a.issue_id));
  } else {
    filtered.sort((a, b) =>
      Number(b.vote_count) - Number(a.vote_count) ||
      Number(b.issue_id) - Number(a.issue_id)
    );
  }

  return filtered;
}

function renderMap(issues) {
  markerLayer.clearLayers();

  const locatedIssues = issues.filter(issue =>
    issue.latitude !== null &&
    issue.latitude !== undefined &&
    issue.longitude !== null &&
    issue.longitude !== undefined &&
    Number.isFinite(Number(issue.latitude)) &&
    Number.isFinite(Number(issue.longitude)) &&
    Number(issue.latitude) >= -90 &&
    Number(issue.latitude) <= 90 &&
    Number(issue.longitude) >= -180 &&
    Number(issue.longitude) <= 180
  );

  locatedIssues.forEach(issue => {
    const color = issue.status === "RESOLVED"
      ? "#0f9d91"
      : issue.status === "IN_PROGRESS"
        ? "#e6a23c"
        : "#2463eb";

    const marker = L.circleMarker(
      [Number(issue.latitude), Number(issue.longitude)],
      {
        radius: 9,
        color,
        fillColor: color,
        fillOpacity: 0.85,
        weight: 2
      }
    );

    marker.bindPopup(`
      <strong>${escapeHTML(issue.title)}</strong><br>
      ${escapeHTML(issue.category_name)}<br>
      Status: ${escapeHTML(statusLabel(issue.status))}<br>
      Votes: ${Number(issue.vote_count) || 0}
    `);

    marker.addTo(markerLayer);
  });
}

function renderIssues() {
  const issues = getFilteredIssues();

  document.getElementById("resultsLabel").textContent =
    `${issues.length} issue${issues.length === 1 ? "" : "s"} found`;

  renderMap(issues);

  if (issues.length === 0) {
    list.innerHTML = `
      <p class="cp-empty">
        No matching issues found. Try changing your filters.
      </p>`;
    return;
  }

  list.innerHTML = issues.map(issue => `
    <article class="cp-issue-card">
      <div class="cp-card-top">
        <div>
          <span class="cp-category">
            ${escapeHTML(issue.category_name)}
          </span>
          <h3>${escapeHTML(issue.title)}</h3>
        </div>
        <span class="cp-status ${statusClass(issue.status)}">
          ${escapeHTML(statusLabel(issue.status))}
        </span>
      </div>

      <p>${escapeHTML(issue.description)}</p>
      <p>📍 ${escapeHTML(issue.location)}</p>

      <div class="cp-card-actions">
        <button
          class="cp-vote-btn ${Number(issue.has_voted) === 1 ? "voted" : ""}"
          data-vote-id="${Number(issue.issue_id)}"
          ${issue.status === "REJECTED" ? "disabled" : ""}
        >
          ${Number(issue.has_voted) === 1 ? "✓ Voted" : "▲ Support"}
          · ${Number(issue.vote_count) || 0}
        </button>

        <button
          class="cp-locate-btn"
          data-locate-id="${Number(issue.issue_id)}"
        >
          View on map
        </button>
      </div>
    </article>
  `).join("");
}

async function loadIssues() {
  list.innerHTML = '<p class="cp-empty">Loading community reports...</p>';

  try {
    const result = await apiRequest(`${API_BASE}/issues/map`);

    if (!Array.isArray(result.issues)) {
      throw new Error("Issue data was not returned correctly.");
    }

    allIssues = result.issues;
    fillCategories();
    updateStats();
    renderIssues();
  } catch (error) {
    console.error("Loading issues:", error);
    list.innerHTML =
      `<p class="cp-empty">${escapeHTML(error.message)}</p>`;
  }
}

list.addEventListener("click", async event => {
  const voteButton = event.target.closest("[data-vote-id]");
  const locateButton = event.target.closest("[data-locate-id]");

  if (voteButton) {
    const issueId = voteButton.dataset.voteId;
    voteButton.disabled = true;

    try {
      await apiRequest(`${API_BASE}/issues/${issueId}/vote`, {
        method: "POST"
      });

      await loadIssues();
    } catch (error) {
      alert(error.message);
      voteButton.disabled = false;
    }
  }

  if (locateButton) {
    const issue = allIssues.find(
      item => Number(item.issue_id) === Number(locateButton.dataset.locateId)
    );

    if (
      issue &&
      issue.latitude !== null &&
      issue.longitude !== null &&
      Number.isFinite(Number(issue.latitude)) &&
      Number.isFinite(Number(issue.longitude))
    ) {
      map.setView(
        [Number(issue.latitude), Number(issue.longitude)],
        17
      );

      markerLayer.eachLayer(marker => {
        const position = marker.getLatLng();

        if (
          Math.abs(position.lat - Number(issue.latitude)) < 0.000001 &&
          Math.abs(position.lng - Number(issue.longitude)) < 0.000001
        ) {
          marker.openPopup();
        }
      });
    } else if (issue) {
      alert("This issue has no map location yet. Open the report and select a location.");
    }
  }
});

[searchInput, categoryFilter, statusFilter, sortFilter].forEach(control => {
  control.addEventListener("input", renderIssues);
  control.addEventListener("change", renderIssues);
});

loadIssues();
