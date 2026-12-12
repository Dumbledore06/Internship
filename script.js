const container = document.getElementById("graph-container");
const searchInput = document.getElementById("searchInput");
const searchResults = document.getElementById("searchResults");
const detailDrawer = document.getElementById("detailDrawer");
const drawerType = document.getElementById("drawerType");
const drawerContent = document.getElementById("drawerContent");
const closeDrawer = document.getElementById("closeDrawer");

let nodes = [];
let links = [];
let allProfs = [];
let focusOnNode = () => {};

// ==========================================
// 0. RICH HANDMADE SCIENTIFIC NOTEBOOK BACKGROUND
// ==========================================
function initInteractiveBackground() {
  const canvas = document.getElementById("bg-canvas");
  const ctx = canvas.getContext("2d");
  let w, h;
  let time = 0;
  const mouse = { x: -9999, y: -9999 };

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener("mouseleave", () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  // 1. Layered Watercolor Washes (richer & fuller)
  const washes = [
    { rx: 0.18, ry: 0.22, r: 420, color: "rgba(79, 70, 229, 0.11)" },
    { rx: 0.82, ry: 0.20, r: 380, color: "rgba(245, 158, 11, 0.09)" },
    { rx: 0.50, ry: 0.52, r: 460, color: "rgba(13, 148, 136, 0.08)" },
    { rx: 0.15, ry: 0.82, r: 360, color: "rgba(168, 85, 247, 0.09)" },
    { rx: 0.85, ry: 0.80, r: 400, color: "rgba(56, 189, 248, 0.08)" }
  ];

  // 2. Floating Equations & Scientific Notes
  const eqList = [
    "iℏ ∂Ψ/∂t = ĤΨ",
    "∇ × E = −∂B/∂t",
    "e^(iπ) + 1 = 0",
    "ΔG = ΔH − TΔS",
    "∂u/∂t = D∇²u",
    "F = −∇U",
    "S = k_B ln Ω",
    "∮ B·dl = μ₀I",
    "λ = h / p",
    "∫ e^(-x²) dx = √π",
    "dN/dt = rN(1 − N/K)",
    "∇·E = ρ/ε₀"
  ];

  const equations = eqList.map((text, i) => ({
    text,
    x: ((i % 4) * 0.24 + 0.08 + Math.random() * 0.1) * window.innerWidth,
    y: (Math.floor(i / 4) * 0.30 + 0.12 + Math.random() * 0.12) * window.innerHeight,
    vx: (Math.random() - 0.5) * 0.12,
    vy: (Math.random() - 0.5) * 0.12,
    size: 13 + Math.random() * 5,
    rot: (Math.random() - 0.5) * 0.25
  }));

  // Helper: Sketchy Compass / Orbital Ring
  function drawSketchyOrbit(cx, cy, rx, ry, angle, glow) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.ellipse(i * 1.4, -i * 1.0, rx + i * 2.5, ry - i * 1.8, 0, 0, Math.PI * 2);
      ctx.strokeStyle = glow > 0
        ? `rgba(251, 191, 36, ${0.14 + glow * 0.28})`
        : "rgba(212, 212, 216, 0.11)";
      ctx.lineWidth = i === 0 ? 1.1 : 0.7;
      ctx.setLineDash(i === 1 ? [4, 7] : []);
      ctx.stroke();
    }

    const px = Math.cos(time * 0.9 + angle) * rx;
    const py = Math.sin(time * 0.9 + angle) * ry;
    ctx.beginPath();
    ctx.arc(px, py, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = glow > 0 ? "rgba(251, 191, 36, 0.75)" : "rgba(212, 212, 216, 0.35)";
    ctx.fill();
    ctx.restore();
  }

  // Helper: Hand-drawn Benzene / Molecular Hexagon Cluster
  function drawHexagon(cx, cy, r, glow) {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const x = cx + r * Math.cos(a);
      const y = cy + r * Math.sin(a);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = glow > 0
      ? `rgba(251, 191, 36, ${0.14 + glow * 0.25})`
      : "rgba(212, 212, 216, 0.11)";
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Inner aromatic ring
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.58, 0, Math.PI * 2);
    ctx.setLineDash([3, 4]);
    ctx.stroke();
    ctx.restore();
  }

  // Helper: Hand-drawn DNA Double Helix
  function drawDNAHelix(baseX, startY, length, glow) {
    ctx.save();
    const steps = 26;
    const stepY = length / steps;
    const strokeCol = glow > 0
      ? `rgba(251, 191, 36, ${0.14 + glow * 0.25})`
      : "rgba(212, 212, 216, 0.10)";

    for (let i = 0; i < steps; i++) {
      const y = startY + i * stepY;
      const phase = i * 0.45 + time * 1.1;
      const x1 = baseX + Math.sin(phase) * 26;
      const x2 = baseX - Math.sin(phase) * 26;

      // Base-pair rung
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Backbone dots
      ctx.fillStyle = strokeCol;
      ctx.beginPath();
      ctx.arc(x1, y, 1.8, 0, Math.PI * 2);
      ctx.arc(x2, y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Helper: Sketchbook Construction Grid & Compass Arcs
  function drawBlueprintLines() {
    ctx.save();
    ctx.strokeStyle = "rgba(161, 161, 170, 0.045)";
    ctx.lineWidth = 1;

    // Subtle vertical & horizontal notebook rules
    const step = 90;
    for (let x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = step; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Large faint compass circle in center
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, Math.min(w, h) * 0.38, 0, Math.PI * 2);
    ctx.setLineDash([6, 10]);
    ctx.strokeStyle = "rgba(212, 212, 216, 0.07)";
    ctx.stroke();

    // Diagonal golden construction line
    ctx.beginPath();
    ctx.moveTo(0, h * 0.85);
    ctx.lineTo(w * 0.85, 0);
    ctx.setLineDash([3, 12]);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.06)";
    ctx.stroke();
    ctx.restore();
  }

  function draw() {
    time += 0.007;
    ctx.clearRect(0, 0, w, h);

    // 1. Watercolor Ink Washes
    washes.forEach((wash, idx) => {
      const cx = wash.rx * w + Math.sin(time * 0.6 + idx) * 40;
      const cy = wash.ry * h + Math.cos(time * 0.5 + idx) * 32;
      const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, wash.r);
      grad.addColorStop(0, wash.color);
      grad.addColorStop(1, "rgba(13, 14, 17, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    });

    // 2. Sketchbook Grid & Compass Arcs
    drawBlueprintLines();

    // 3. Standing Waves (Top & Bottom)
    ctx.save();
    for (let layer = 0; layer < 2; layer++) {
      ctx.beginPath();
      const baseLine = layer === 0 ? h * 0.76 : h * 0.24;
      for (let x = 0; x <= w; x += 10) {
        const y =
          baseLine +
          Math.sin(x * (0.005 + layer * 0.002) + time * (layer === 0 ? 1 : -1.2)) *
            (26 - layer * 6) *
            Math.cos(x * 0.0025);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = layer === 0 ? "rgba(212, 212, 216, 0.09)" : "rgba(251, 191, 36, 0.07)";
      ctx.lineWidth = 1.2;
      if (layer === 1) ctx.setLineDash([5, 7]);
      ctx.stroke();
    }
    ctx.restore();

    // 4. Atomic / Planetary Sketchy Orbits (Top-Right & Bottom-Left)
    const o1Glow = Math.max(0, 1 - Math.hypot(mouse.x - w * 0.84, mouse.y - h * 0.22) / 250);
    drawSketchyOrbit(w * 0.84, h * 0.22, 105, 40, 0.4 + time * 0.04, o1Glow);
    drawSketchyOrbit(w * 0.84, h * 0.22, 105, 40, -0.8 - time * 0.03, o1Glow);
    drawSketchyOrbit(w * 0.84, h * 0.22, 60, 60, time * 0.02, o1Glow);

    const o2Glow = Math.max(0, 1 - Math.hypot(mouse.x - w * 0.16, mouse.y - h * 0.78) / 250);
    drawSketchyOrbit(w * 0.16, h * 0.78, 125, 50, -0.3 + time * 0.03, o2Glow);
    drawSketchyOrbit(w * 0.16, h * 0.78, 75, 32, 0.9 - time * 0.04, o2Glow);

    // 5. Molecular Benzene Cluster (Bottom-Right)
    const hexX = w * 0.82;
    const hexY = h * 0.78;
    const hexGlow = Math.max(0, 1 - Math.hypot(mouse.x - hexX, mouse.y - hexY) / 220);
    drawHexagon(hexX, hexY, 34, hexGlow);
    drawHexagon(hexX + 59, hexY, 34, hexGlow);
    drawHexagon(hexX + 29.5, hexY - 51, 34, hexGlow);

    // 6. DNA Double Helix (Right-Mid Margin)
    const dnaX = w * 0.93;
    const dnaGlow = Math.max(0, 1 - Math.abs(mouse.x - dnaX) / 160);
    drawDNAHelix(dnaX, h * 0.34, h * 0.34, dnaGlow);

    // 7. Handwritten Floating Equations
    equations.forEach((eq) => {
      eq.x += eq.vx;
      eq.y += eq.vy;
      if (eq.x < -120) eq.x = w + 60;
      if (eq.x > w + 120) eq.x = -60;
      if (eq.y < -40) eq.y = h + 40;
      if (eq.y > h + 40) eq.y = -40;

      const dist = Math.hypot(mouse.x - eq.x, mouse.y - eq.y);
      const near = dist < 190 ? (190 - dist) / 190 : 0;

      ctx.save();
      ctx.translate(eq.x, eq.y);
      ctx.rotate(eq.rot);
      ctx.font = `italic ${eq.size}px "Playfair Display", Georgia, serif`;
      ctx.fillStyle = near > 0
        ? `rgba(251, 191, 36, ${0.18 + near * 0.45})`
        : "rgba(212, 212, 216, 0.13)";
      ctx.fillText(eq.text, 0, 0);
      ctx.restore();
    });

    requestAnimationFrame(draw);
  }
  draw();
}

// ==========================================
// 1. LOAD DATA & BUILD GRAPH
// ==========================================
async function initGraph() {
  try {
    const res = await fetch("profs.json");
    allProfs = await res.json();
    buildGraphData(allProfs);
    renderGraph();
  } catch (err) {
    console.error("Error loading profs.json:", err);
  }
}

function buildGraphData(profs) {
  const topicMap = new Map();

  profs.forEach((prof) => {
    const profNodeId = `prof-${prof.id}`;
    nodes.push({
      id: profNodeId,
      label: prof.name,
      type: "prof",
      data: prof,
    });

    prof.tags.forEach((tag) => {
      const topicNodeId = `topic-${tag}`;
      if (!topicMap.has(topicNodeId)) {
        const topicNode = {
          id: topicNodeId,
          label: tag,
          type: "topic",
          profs: [],
        };
        topicMap.set(topicNodeId, topicNode);
        nodes.push(topicNode);
      }
      topicMap.get(topicNodeId).profs.push(prof);
      links.push({ source: profNodeId, target: topicNodeId });
    });
  });
}

// ==========================================
// 2. RENDER INTERACTIVE D3 GRAPH
// ==========================================
function renderGraph() {
  const width = container.clientWidth;
  const height = container.clientHeight;

  const svg = d3
    .select("#graph-container")
    .append("svg")
    .attr("width", "100%")
    .attr("height", "100%")
    .on("click", (e) => {
      if (e.target.tagName === "svg") hideDrawer();
    });

  const g = svg.append("g");

  const zoom = d3
    .zoom()
    .scaleExtent([0.4, 3])
    .on("zoom", (event) => g.attr("transform", event.transform));
  svg.call(zoom);

  focusOnNode = (targetNode) => {
    const scale = 1.4;
    const x = width / 2 - targetNode.x * scale;
    const y = height / 2 - targetNode.y * scale;
    svg
      .transition()
      .duration(600)
      .call(zoom.transform, d3.zoomIdentity.translate(x, y).scale(scale));
  };

  const simulation = d3
    .forceSimulation(nodes)
    .force("link", d3.forceLink(links).id((d) => d.id).distance(115))
    .force("charge", d3.forceManyBody().strength(-320))
    .force("center", d3.forceCenter(width / 2, height / 2))
    .force("collide", d3.forceCollide().radius(36));

  const link = g
    .append("g")
    .selectAll("line")
    .data(links)
    .join("line")
    .attr("stroke", "#27272a")
    .attr("stroke-width", 1.5);

  const node = g
    .append("g")
    .selectAll("g")
    .data(nodes)
    .join("g")
    .style("cursor", "pointer")
    .call(
      d3
        .drag()
        .on("start", (event, d) => {
          if (!event.active) simulation.alphaTarget(0.3).restart();
          d.fx = d.x;
          d.fy = d.y;
        })
        .on("drag", (event, d) => {
          d.fx = event.x;
          d.fy = event.y;
        })
        .on("end", (event, d) => {
          if (!event.active) simulation.alphaTarget(0);
          d.fx = null;
          d.fy = null;
        })
    );

  node
    .append("circle")
    .attr("r", (d) => (d.type === "prof" ? 10 : 6.5))
    .attr("fill", (d) => (d.type === "prof" ? "#fbbf24" : "#a1a1aa"))
    .attr("stroke", "#0c0c0e")
    .attr("stroke-width", 2);

  node
    .append("text")
    .text((d) => d.label)
    .attr("x", 14)
    .attr("y", 4)
    .attr("fill", (d) => (d.type === "prof" ? "#f4f4f5" : "#a1a1aa"))
    .style("font-size", (d) => (d.type === "prof" ? "12px" : "11px"))
    .style("font-family", (d) =>
      d.type === "prof" ? "Inter, sans-serif" : "JetBrains Mono, monospace"
    )
    .style("pointer-events", "none");

  const linkedByIndex = {};
  links.forEach((l) => {
    const s = typeof l.source === "object" ? l.source.id : l.source;
    const t = typeof l.target === "object" ? l.target.id : l.target;
    linkedByIndex[`${s},${t}`] = true;
    linkedByIndex[`${t},${s}`] = true;
  });

  function isConnected(a, b) {
    return a.id === b.id || linkedByIndex[`${a.id},${b.id}`];
  }

  node
    .on("mouseover", (_, d) => {
      node.style("opacity", (o) => (isConnected(d, o) ? 1 : 0.15));
      link
        .style("stroke", (l) =>
          l.source.id === d.id || l.target.id === d.id ? "#fbbf24" : "#27272a"
        )
        .style("stroke-opacity", (l) =>
          l.source.id === d.id || l.target.id === d.id ? 0.9 : 0.1
        );
    })
    .on("mouseout", () => {
      applySearch();
    })
    .on("click", (event, d) => {
      event.stopPropagation();
      openDrawer(d);
    });

  simulation.on("tick", () => {
    link
      .attr("x1", (d) => d.source.x)
      .attr("y1", (d) => d.source.y)
      .attr("x2", (d) => d.target.x)
      .attr("y2", (d) => d.target.y);

    node.attr("transform", (d) => `translate(${d.x},${d.y})`);
  });

  // ==========================================
  // 3. LIVE SEARCH + DROPDOWN RESULTS
  // ==========================================
  function applySearch() {
    const q = searchInput.value.trim().toLowerCase();

    if (!q) {
      searchResults.classList.add("hidden");
      searchResults.innerHTML = "";
      node.style("opacity", 1);
      link.style("stroke", "#27272a").style("stroke-opacity", 1);
      return;
    }

    const matchedNodes = [];
    const matchedIds = new Set();

    nodes.forEach((n) => {
      if (n.type === "prof") {
        const p = n.data;
        const hit =
          p.name.toLowerCase().includes(q) ||
          p.institute.toLowerCase().includes(q) ||
          p.department.toLowerCase().includes(q) ||
          p.workType.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q));
        if (hit) {
          matchedIds.add(n.id);
          matchedNodes.push(n);
        }
      } else if (n.label.toLowerCase().includes(q)) {
        matchedIds.add(n.id);
        matchedNodes.push(n);
      }
    });

    node.style("opacity", (n) => {
      if (matchedIds.has(n.id)) return 1;
      for (const id of matchedIds) {
        if (linkedByIndex[`${id},${n.id}`]) return 0.75;
      }
      return 0.12;
    });

    link
      .style("stroke", (l) =>
        matchedIds.has(l.source.id) || matchedIds.has(l.target.id)
          ? "#fbbf24"
          : "#27272a"
      )
      .style("stroke-opacity", (l) =>
        matchedIds.has(l.source.id) || matchedIds.has(l.target.id) ? 0.75 : 0.08
      );

    searchResults.classList.remove("hidden");
    if (matchedNodes.length === 0) {
      searchResults.innerHTML = `<p class="text-[11px] text-zinc-500 px-2 py-1.5 mono">No matches found</p>`;
      return;
    }

    searchResults.innerHTML = matchedNodes
      .map(
        (n) => `
      <button onclick="selectSearchResult('${n.id}')" class="w-full text-left px-2.5 py-2 rounded-lg hover:bg-zinc-800/80 transition flex items-center justify-between gap-2">
        <span class="text-xs text-zinc-200 truncate">${n.label}</span>
        <span class="mono text-[10px] px-1.5 py-0.5 rounded ${
          n.type === "prof"
            ? "bg-amber-400/15 text-amber-400"
            : "bg-zinc-800 text-zinc-400"
        }">${n.type}</span>
      </button>
    `
      )
      .join("");
  }

  searchInput.addEventListener("input", applySearch);
}

window.selectSearchResult = function (nodeId) {
  const target = nodes.find((n) => n.id === nodeId);
  if (target) {
    focusOnNode(target);
    openDrawer(target);
  }
};

// ==========================================
// 4. SLIDE-OVER DRAWER LOGIC
// ==========================================
function openDrawer(nodeData) {
  detailDrawer.classList.remove("translate-x-full");

  if (nodeData.type === "prof") {
    const p = nodeData.data;
    drawerType.textContent = `PROFESSOR // ${p.workType}`;

    const avatarHtml = p.photo
      ? `<img src="${p.photo}" alt="${p.name}" class="w-16 h-16 rounded-full object-cover border border-zinc-700 mb-3" />`
      : `<div class="w-14 h-14 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-amber-400 font-semibold text-lg mb-3">${p.name.split(" ").pop()[0]}</div>`;

    drawerContent.innerHTML = `
      ${avatarHtml}
      <h2 class="text-xl font-semibold text-white">${p.name}</h2>
      <p class="mono text-xs text-amber-400 mt-1">${p.institute} • ${p.department}</p>

      <p class="text-sm text-zinc-300 mt-4 leading-relaxed">${p.summary}</p>

      <div class="mt-5">
        <p class="mono text-[10px] uppercase tracking-wider text-zinc-500 mb-2">Research Areas</p>
        <div class="flex flex-wrap gap-1.5">
          ${p.tags
            .map(
              (t) =>
                `<span class="mono text-[11px] bg-zinc-900 border border-zinc-800 text-zinc-300 px-2.5 py-1 rounded-md">${t}</span>`
            )
            .join("")}
        </div>
      </div>

      <div class="mt-6 pt-5 border-t border-zinc-800 flex flex-col gap-2.5">
        <button onclick="copyEmail('${p.email}', this)" class="w-full py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-zinc-950 font-medium text-xs transition">
          Copy Email (${p.email})
        </button>
        <a href="${p.website}" target="_blank" class="w-full text-center py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-medium transition">
          Open Profile / Scholar ↗
        </a>
      </div>
    `;
  } else {
    drawerType.textContent = "RESEARCH TOPIC";
    drawerContent.innerHTML = `
      <h2 class="text-xl font-semibold text-white">${nodeData.label}</h2>
      <p class="mono text-xs text-zinc-400 mt-1">${nodeData.profs.length} connected professor(s)</p>

      <div class="mt-5 flex flex-col gap-3">
        ${nodeData.profs
          .map(
            (p) => `
          <div onclick="openProfById(${p.id})" class="p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800 hover:border-amber-400/60 cursor-pointer transition">
            <div class="text-sm font-medium text-white">${p.name}</div>
            <div class="mono text-[11px] text-amber-400 mt-0.5">${p.institute} • ${p.department}</div>
          </div>
        `
          )
          .join("")}
      </div>
    `;
  }
}

window.openProfById = function (id) {
  const target = nodes.find((n) => n.id === `prof-${id}`);
  if (target) {
    focusOnNode(target);
    openDrawer(target);
  }
};

window.copyEmail = function (email, btn) {
  navigator.clipboard.writeText(email);
  const oldText = btn.textContent;
  btn.textContent = "✓ Copied to clipboard!";
  setTimeout(() => (btn.textContent = oldText), 1500);
};

function hideDrawer() {
  detailDrawer.classList.add("translate-x-full");
}

closeDrawer.addEventListener("click", hideDrawer);

initInteractiveBackground();
initGraph();