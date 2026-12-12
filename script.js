
let allProfs = [];
let savedIds = JSON.parse(localStorage.getItem("savedProfs")) || [];
let showSavedOnly = false;

const searchInput = document.getElementById("searchInput");
const workTypeFilter = document.getElementById("workTypeFilter");
const savedToggle = document.getElementById("savedToggle");
const profGrid = document.getElementById("profGrid");
const resultCount = document.getElementById("resultCount");

// 1. Load data from profs.json
async function loadProfs() {
  try {
    const response = await fetch("profs.json");
    allProfs = await response.json();
    updateSavedButton();
    renderProfs();
  } catch (err) {
    resultCount.textContent = "Error loading profs.json. Make sure you are running Live Server!";
    console.error(err);
  }
}

// 2. Render cards based on active filters
function renderProfs() {
  const query = searchInput.value.toLowerCase();
  const workType = workTypeFilter.value;

  const filtered = allProfs.filter((prof) => {
    const matchesSearch =
      prof.name.toLowerCase().includes(query) ||
      prof.institute.toLowerCase().includes(query) ||
      prof.department.toLowerCase().includes(query) ||
      prof.summary.toLowerCase().includes(query) ||
      prof.tags.some((tag) => tag.toLowerCase().includes(query));

    const matchesWorkType = workType === "All" || prof.workType === workType;
    const matchesSaved = !showSavedOnly || savedIds.includes(prof.id);

    return matchesSearch && matchesWorkType && matchesSaved;
  });

  resultCount.textContent = `Showing ${filtered.length} professor(s)`;
  profGrid.innerHTML = "";

  if (filtered.length === 0) {
    profGrid.innerHTML = `<p class="text-slate-400 col-span-full text-center py-10">No matching professors found.</p>`;
    return;
  }

  filtered.forEach((prof) => {
    const isSaved = savedIds.includes(prof.id);
    const card = document.createElement("div");
    card.className = "bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-indigo-500/60 transition";

    card.innerHTML = `
      <div>
        <div class="flex justify-between items-start gap-2">
          <div>
            <h2 class="text-lg font-semibold text-white">${prof.name}</h2>
            <p class="text-xs text-indigo-400 font-medium">${prof.institute} • ${prof.department}</p>
          </div>
          <button onclick="toggleSave(${prof.id})" class="text-xl ${isSaved ? "text-amber-400" : "text-slate-600 hover:text-amber-300"} transition" title="Bookmark">
            ★
          </button>
        </div>

        <span class="inline-block mt-3 text-[11px] uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300">
          ${prof.workType}
        </span>

        <p class="text-sm text-slate-300 mt-3 leading-relaxed">${prof.summary}</p>

        <div class="flex flex-wrap gap-1.5 mt-4">
          ${prof.tags.map((tag) => `<span class="text-xs bg-indigo-950/70 text-indigo-300 border border-indigo-800/50 px-2 py-0.5 rounded-md">${tag}</span>`).join("")}
        </div>
      </div>

      <div class="flex gap-2 mt-5 pt-4 border-t border-slate-800">
        <button onclick="copyEmail('${prof.email}', this)" class="flex-1 text-xs bg-slate-800 hover:bg-slate-700 py-2 rounded-lg font-medium transition">
          Copy Email
        </button>
        <a href="${prof.website}" target="_blank" class="flex-1 text-center text-xs bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600/30 py-2 rounded-lg font-medium transition">
          Profile ↗
        </a>
      </div>
    `;
    profGrid.appendChild(card);
  });
}

// 3. Copy email helper
window.copyEmail = function (email, btn) {
  navigator.clipboard.writeText(email);
  btn.textContent = "Copied!";
  setTimeout(() => (btn.textContent = "Copy Email"), 1500);
};

// 4. Bookmark / Save helper
window.toggleSave = function (id) {
  if (savedIds.includes(id)) {
    savedIds = savedIds.filter((item) => item !== id);
  } else {
    savedIds.push(id);
  }
  localStorage.setItem("savedProfs", JSON.stringify(savedIds));
  updateSavedButton();
  renderProfs();
};

function updateSavedButton() {
  savedToggle.textContent = `★ Saved Only (${savedIds.length})`;
  savedToggle.className = showSavedOnly
    ? "bg-amber-500/20 border border-amber-400 text-amber-300 rounded-lg px-3 py-2.5 text-sm font-medium transition"
    : "bg-slate-900 border border-slate-700 hover:border-amber-400 rounded-lg px-3 py-2.5 text-sm font-medium transition";
}

// Event Listeners
searchInput.addEventListener("input", renderProfs);
workTypeFilter.addEventListener("change", renderProfs);
savedToggle.addEventListener("click", () => {
  showSavedOnly = !showSavedOnly;
  updateSavedButton();
  renderProfs();
});

loadProfs();
