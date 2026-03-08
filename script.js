// ─── INIT LENIS (Smooth Scroll) ──────────────────────────────────────────────
let lenis;
try {
  lenis = new Lenis({
    duration: 1.6,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 1.2,
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
} catch(e) {
  console.warn("Lenis not loaded. Falling back to native scroll.");
}

// ─── CURSOR ──────────────────────────────────────────────────────────────────
const cursor = document.getElementById("cursor");
let cursorX = 0, cursorY = 0, targetX = 0, targetY = 0;

window.addEventListener("mousemove", (e) => {
  targetX = e.clientX; targetY = e.clientY;
});

function drawCursor() {
  cursorX += (targetX - cursorX) * 0.15;
  cursorY += (targetY - cursorY) * 0.15;
  if(cursor) {
    cursor.style.left = cursorX + "px";
    cursor.style.top = cursorY + "px";
  }
  requestAnimationFrame(drawCursor);
}
drawCursor();

// Cursor Interaction Hints
document.addEventListener("mouseover", (e) => {
  if (e.target.closest("a, button, .work-tile, .timeline-item")) {
    document.body.classList.add("cursor-hover");
  } else if (e.target.closest("svg")) {
    document.body.classList.add("cursor-drag");
  }
});
document.addEventListener("mouseout", (e) => {
  if (e.target.closest("a, button, .work-tile, .timeline-item")) {
    document.body.classList.remove("cursor-hover");
  } else if (e.target.closest("svg")) {
    document.body.classList.remove("cursor-drag");
  }
});

// ─── INK TRAIL CANVAS ────────────────────────────────────────────────────────
const inkCanvas = document.getElementById("ink-canvas");
if (inkCanvas) {
  const ctx = inkCanvas.getContext("2d");
  let inkDrops = [];
  
  function resizeCanvas() {
    inkCanvas.width = window.innerWidth;
    inkCanvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  window.addEventListener("mousemove", (e) => {
    // Only drop ink occasionally for a subtle effect
    if (Math.random() > 0.8) {
      inkDrops.push({
        x: e.clientX,
        y: e.clientY,
        radius: Math.random() * 8 + 3,
        alpha: Math.random() * 0.05 + 0.01 // very subtle
      });
    }
  });

  function animateInk() {
    ctx.clearRect(0, 0, inkCanvas.width, inkCanvas.height);
    for (let i = inkDrops.length - 1; i >= 0; i--) {
      let p = inkDrops[i];
      p.alpha -= 0.0005; // slow fade
      p.radius += 0.05;  // slow spread
      
      if (p.alpha <= 0) {
        inkDrops.splice(i, 1);
        continue;
      }
      
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 0, 0, ${p.alpha})`; // Black ink
      ctx.fill();
    }
    requestAnimationFrame(animateInk);
  }
  animateInk();
}

// ─── MA BREATHING OVERLAY (Subtle pulse) ─────────────────────────────────────
const maOverlay = document.getElementById("ma-overlay");
if (maOverlay) {
  // A subtle "breathing" rhythm (間) — roughly 7 seconds cycle
  gsap.to(maOverlay, {
    opacity: 0.03, // just barely perceptible
    duration: 3.5,
    ease: "sine.inOut",
    yoyo: true,
    repeat: -1,
    delay: 5 // start after initial load
  });
}

// ─── FLOATING NAV & SCROLL SPY ───────────────────────────────────────────────
const sceneNav = document.getElementById("scene-nav");
const navDots = document.querySelectorAll(".nav-dot");
const scenes = document.querySelectorAll(".scene");

function smoothScrollTo(el) {
  if (!el) return;
  if (lenis) { lenis.scrollTo(el, { offset: 0, duration: 1.6 }); }
  else { el.scrollIntoView({ behavior: "smooth" }); }
}

navDots.forEach((dot) => {
  dot.addEventListener("click", () => {
    const target = document.getElementById(dot.dataset.target);
    smoothScrollTo(target);
  });
});

if (typeof ScrollTrigger !== 'undefined') {
  scenes.forEach((scene) => {
    ScrollTrigger.create({
      trigger: scene,
      start: "top center",
      end: "bottom center",
      onToggle: (self) => {
        if (self.isActive) {
          navDots.forEach(d => d.classList.remove("active"));
          const activeDot = document.querySelector(`.nav-dot[data-target="${scene.id}"]`);
          if (activeDot) activeDot.classList.add("active");
          
          if (scene.id === "arrival") {
            gsap.to(sceneNav, { opacity: 0, x: 20, pointerEvents: "none", duration: 0.5 });
          } else {
            gsap.to(sceneNav, { opacity: 1, x: 0, pointerEvents: "all", duration: 0.5 });
          }
        }
      }
    });
  });
  // Hide nav initially on load
  gsap.set(sceneNav, { opacity: 0, x: 20, pointerEvents: "none" });
}

// ─── LOADER ──────────────────────────────────────────────────────────────────
function dismissLoader() {
  const loader = document.getElementById("loader");
  if (!loader || loader._dismissed) return;
  loader._dismissed = true;
  // Use CSS transition (works even if GSAP not loaded)
  loader.style.transition = "opacity 0.9s ease";
  loader.style.opacity = "0";
  setTimeout(() => {
    loader.style.display = "none";
    try { initAnimations(); } catch(e) { console.warn("initAnimations error:", e); }
  }, 950);
}

// Primary: fire on load event
window.addEventListener("load", () => setTimeout(dismissLoader, 800));
// Safety net: dismiss after 3s regardless
setTimeout(dismissLoader, 3000);


// ─── GSAP SCROLL ANIMATIONS ──────────────────────────────────────────────────
function initAnimations() {
  if (typeof ScrollTrigger === 'undefined' || typeof gsap === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  // 1. Hero Reveal (starts immediately after load)
  gsap.fromTo(".hero-img", 
    { scale: 1.2, filter: "brightness(0.5) contrast(1.2)" }, 
    { scale: 1.05, filter: "brightness(0.9) contrast(1.1)", duration: 2.5, ease: "power3.out" }
  );
  gsap.to(".reveal-up", {
    y: 0, opacity: 1, duration: 1.2, stagger: 0.2, ease: "power3.out", delay: 0.4
  });

  // 2. Parallax Hero via ScrollTrigger
  gsap.to(".hero-img", {
    yPercent: 20,
    ease: "none",
    scrollTrigger: {
      trigger: "#arrival",
      start: "top top",
      end: "bottom top",
      scrub: 1.2
    }
  });

  // 3. Section Text fades
  gsap.utils.toArray(".reveal-fade").forEach(el => {
    gsap.fromTo(el, { opacity: 0, y: 30 }, {
      opacity: 1, y: 0, duration: 1.2, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 85%" }
    });
  });

  // 4. Project Tiles Stagger
  ScrollTrigger.create({
    trigger: "#workGrid",
    start: "top 75%",
    onEnter: () => {
      gsap.fromTo(".reveal-tile", 
        { opacity: 0, y: 60, rotationY: 5 },
        { opacity: 1, y: 0, rotationY: 0, duration: 1.2, stagger: 0.15, ease: "power3.out", overwrite: "auto" }
      );
    }
  });

  // 5. Timeline Nodes Reveal
  gsap.utils.toArray(".reveal-timeline").forEach((node, i) => {
    gsap.fromTo(node, 
      { opacity: 0, x: -40 },
      { opacity: 1, x: 0, duration: 1, delay: i * 0.1, ease: "power3.out",
        scrollTrigger: { trigger: ".timeline", start: "top 70%" }
      }
    );
  });
}

// ─── ARCHIVE (CREDENTIALS) ───
if (typeof gsap !== 'undefined') {
  document.getElementById("downloadBtn")?.addEventListener("click", function() {
    gsap.to(this.querySelector(".dl-arrow"), {
      y: 10, duration: 0.3, yoyo: true, repeat: 1, ease: "power1.inOut"
    });
    setTimeout(() => {
      alert("Resume download sequence initiated. (Placeholder)");
    }, 600);
  });
}

// ─── MIND GRAPH (SVG Nodes) ───
const svg = document.getElementById("mind-svg");
if (svg) {
  const nodes = [
    { id: "AI", label: "Artificial Intelligence", x: 400, y: 210, r: 18, important: true },
    { id: "Sys", label: "Systems", x: 250, y: 150, r: 12 },
    { id: "Sec", label: "Security", x: 550, y: 150, r: 14 },
    { id: "BC", label: "Blockchain", x: 250, y: 280, r: 12 },
    { id: "CV", label: "Computer Vision", x: 550, y: 280, r: 10 },
    { id: "Math", label: "Mathematics", x: 400, y: 80, r: 8 },
    { id: "Cog", label: "Cognition", x: 120, y: 210, r: 8 },
    { id: "OS", label: "Operating Systems", x: 680, y: 210, r: 8 }
  ];

  const links = [
    { source: "AI", target: "Sys" }, { source: "AI", target: "Sec" },
    { source: "AI", target: "BC" }, { source: "AI", target: "CV" },
    { source: "AI", target: "Math" }, { source: "Sys", target: "Sec" },
    { source: "Sys", target: "OS" }, { source: "CV", target: "Math" },
    { source: "AI", target: "Cog" }, { source: "Sec", target: "BC" }
  ];

  // Draw links
  links.forEach(link => {
    const src = nodes.find(n => n.id === link.source);
    const tgt = nodes.find(n => n.id === link.target);
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", src.x); line.setAttribute("y1", src.y);
    line.setAttribute("x2", tgt.x); line.setAttribute("y2", tgt.y);
    line.setAttribute("class", "mind-link");
    svg.appendChild(line);
  });

  // Draw nodes
  nodes.forEach(node => {
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "mind-node");
    
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("cx", node.x); circle.setAttribute("cy", node.y);
    circle.setAttribute("r", node.r);
    
    // Add pulsing effect for the central node
    if (node.important) {
      circle.style.fill = "var(--accent)";
      const pulseObj = { r: node.r };
      if (typeof gsap !== 'undefined') {
        gsap.to(pulseObj, {
          r: node.r + 4, duration: 1.5, repeat: -1, yoyo: true, ease: "sine.inOut",
          onUpdate: () => circle.setAttribute("r", pulseObj.r)
        });
      }
    }
    
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", node.x); text.setAttribute("y", node.y + node.r + 15);
    text.textContent = node.label;
    
    g.appendChild(circle);
    g.appendChild(text);
    svg.appendChild(g);
  });
}

// ─── PHILOSOPHY CAROUSEL ───
const quotes = [
  "Every system has patterns. I study them.",
  "Complexity is just simplicity that we don't understand yet.",
  "Security is not a state, it is a continuous observation.",
  "The space between the components is as important as the components themselves."
];
let currentQuote = 0;
const quoteText = document.getElementById("carouselQuote");
const cDots = document.querySelectorAll(".cdot");

if (quoteText && typeof gsap !== 'undefined') {
  setInterval(() => {
    gsap.to(quoteText, { opacity: 0, y: -10, duration: 0.5, onComplete: () => {
      currentQuote = (currentQuote + 1) % quotes.length;
      quoteText.textContent = quotes[currentQuote];
      cDots.forEach((d, i) => d.classList.toggle("active", i === currentQuote));
      gsap.fromTo(quoteText, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5 });
    }});
  }, 6000);
}

// ─── EASTER EGGS ───

// 1. Konami Code -> Hidden Chamber
let konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let konamiIndex = 0;

document.addEventListener('keydown', (e) => {
  if (e.key === konamiCode[konamiIndex]) {
    konamiIndex++;
    if (konamiIndex === konamiCode.length) {
      // Open the hidden chamber!
      activateChamber();
      konamiIndex = 0;
    }
  } else {
    konamiIndex = 0; // reset
  }
});

function activateChamber() {
  if (typeof gsap === 'undefined') { window.location.href = "chamber.html"; return; }
  // Fade out everything and redirect
  const hint = document.getElementById("hint-bar");
  if(hint) hint.style.opacity = "1";
  
  gsap.to("body", {
    opacity: 0,
    backgroundColor: "#1a1007",
    duration: 1.5,
    ease: "power2.inOut",
    onComplete: () => {
      window.location.href = "chamber.html"; // The hidden page
    }
  });
}

// 2. Press '?' for random thought
const modal = document.getElementById("quote-modal");
const modalQuote = document.getElementById("modalQuoteText");
const closeBtn = document.getElementById("modalClose");

document.addEventListener('keydown', (e) => {
  if (e.key === '?' && modal) {
    if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') return;
    const thoughts = [
      "I wonder if a neural network feels the gradients updating.",
      "A hash function destroying data is technically the purest form of Kanso.",
      "At what layer of abstraction do we stop being responsible for the bugs?",
      "Silence is a feature, not a bug."
    ];
    modalQuote.textContent = thoughts[Math.floor(Math.random() * thoughts.length)];
    modal.style.display = "flex";
    if (typeof gsap !== 'undefined') {
      gsap.fromTo(".modal-card", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 });
    }
  }
  
  // 3. Press 'M' to jump strictly to Mind Graph
  if ((e.key === 'm' || e.key === 'M') && !modal) {
      if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') return;
      const mg = document.getElementById("mindgraph");
      smoothScrollTo(mg);
  }
});

closeBtn?.addEventListener("click", () => {
  if (typeof gsap !== 'undefined') {
    gsap.to(".modal-card", { y: -20, opacity: 0, duration: 0.4, onComplete: () => modal.style.display = "none" });
  } else {
    modal.style.display = "none";
  }
});
