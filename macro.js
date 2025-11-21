/* -----------------------------------------------------------
   SMOOTH SCROLL - Remplace scrollIntoView par GSAP
----------------------------------------------------------- */
document.querySelectorAll('.nav a').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const target = document.querySelector(link.getAttribute('href'));
    gsap.to(window, {duration: 0.9, scrollTo: target, ease: "power3.out"});
  });
});

/* -----------------------------------------------------------
   FADE-IN + SLIDE-IN ON SCROLL (GSAP + ScrollTrigger)
----------------------------------------------------------- */
gsap.registerPlugin(ScrollTrigger);

gsap.utils.toArray(".section").forEach(sec => {
  gsap.from(sec, {
    opacity: 0,
    y: 40,
    duration: 1,
    ease: "power2.out",
    scrollTrigger: {
      trigger: sec,
      start: "top 85%",
      toggleActions: "play none none reverse"
    }
  });
});

/* -----------------------------------------------------------
   PARALLAX TITLES
----------------------------------------------------------- */
gsap.utils.toArray("h2").forEach(title => {
  gsap.from(title, {
    y: 50,
    opacity: 0,
    duration: 1.2,
    ease: "power3.out",
    scrollTrigger: {
      trigger: title,
      start: "top 90%"
    }
  });
});

/* -----------------------------------------------------------
   PROGRESS BAR ON THE LEFT (Futuriste)
----------------------------------------------------------- */
const progressBar = document.createElement("div");
progressBar.style.position = "fixed";
progressBar.style.left = "0";
progressBar.style.top = "0";
progressBar.style.width = "4px";
progressBar.style.height = "0";
progressBar.style.background = "var(--accent)";
progressBar.style.zIndex = "9999";
progressBar.style.transition = "height 0.2s linear";
document.body.appendChild(progressBar);

window.addEventListener("scroll", () => {
  const scroll = window.scrollY;
  const height = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.height = (scroll / height) * 100 + "%";
});

/* -----------------------------------------------------------
   CARD HOVER: neon glow
----------------------------------------------------------- */
document.querySelectorAll(".card").forEach(card => {
  card.addEventListener("mouseenter", () => {
    gsap.to(card, {duration: 0.3, boxShadow: "0 0 18px var(--neon)"});
  });
  card.addEventListener("mouseleave", () => {
    gsap.to(card, {duration: 0.3, boxShadow: "none"});
  });
});

/* -----------------------------------------------------------
   MAP ANIMATION WHEN VISIBLE
----------------------------------------------------------- */
ScrollTrigger.create({
  trigger: "#mapContainer",
  start: "top 75%",
  onEnter: () => {
    gsap.from("#mapContainer", {
      scale: 0.92,
      opacity: 0,
      duration: 1,
      ease: "power2.out"
    });
  }
});
