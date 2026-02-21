/* =========================================================
   Sayram Website Script
   - Carousel (3-card peek)
   - Burger menu (mobile)
========================================================= */

/* -------------------------
   DATA: Food Slides
------------------------- */
const foods = [
  {
    image: "./Menu/Assets/meals/classic-soup.jpg",
    title: "Classic Beef Noodles",
    description: "Traditional hand-pulled noodles with rich beef broth.",
    price: "$18.90",
    badge: "#1 Bestseller"
  },
  {
    image: "./Menu/Assets/meals/uzbek-polo-rice-combo.jpg",
    title: "Uzbek Polo Rice Combo",
    description: "Large combo platter of Uzbek pilov with assorted sides",
    price: "$88.00",
    badge: "Chef’s Choice"
  },
  {
    image: "./Menu/Assets/meals/mix-grill.jpg",
    title: "Mix Grill",
    description: "Combination platter of lamb, chicken and skewers with rice and salad.",
    price: "$45.50",
    badge: "Family Feast"
  },
  {
    image: "./Menu/Assets/meals/sizzling-mongolian-beef.jpg",
    title: "Sizzling Mongolian Beef",
    description: "Tender beef slices stir-fried with vegetables in Mongolian style sauce, served on a hot sizzling plate.",
    price: "$35",
    badge: "🔥 Most Ordered"
  },
  {
    image: "./Menu/Assets/meals/lamb-dumplings.jpg",
    title: "Lamb Dumplings (12 Pieces)",
    description: "Handmade boiled dumplings filled with seasoned lamb.",
    price: "$20.00",
    badge: "Family Favorite"
  },
  {
    image: "./Menu/Assets/meals/chicken-potato-stew.jpg",
    title: "Dapanji",
    description: "Hearty chicken and potato dish with bold spices.",
    price: "$48.00",
    badge: "Spicy Special"
  }
];

/* =========================================================
   CAROUSEL
========================================================= */
(function initCarousel() {
  // Elements
  const imgLeft   = document.getElementById("img-left");
  const imgCenter = document.getElementById("img-center");
  const imgRight  = document.getElementById("img-right");

  const titleEl = document.getElementById("food-title");
  const descEl  = document.getElementById("food-description");
  const priceEl = document.getElementById("food-price");
  const badgeEl = document.getElementById("food-badge");

  const dotsContainer = document.getElementById("dots");
  const prevBtn = document.querySelector(".c-left");
  const nextBtn = document.querySelector(".c-right");
  const track   = document.querySelector(".c-track");

  // If carousel HTML isn't on the page, stop quietly
  if (!imgLeft || !imgCenter || !imgRight || !titleEl || !descEl || !priceEl || !dotsContainer || !prevBtn || !nextBtn || !track) {
    return;
  }

  let current = 0;
  let animating = false;

  // Keep your “instant looks better” choice:
  const DURATION = 0; // set to 350/450 later if you want animation

  const idx = (i) => (i + foods.length) % foods.length;

  function render() {
    const left   = foods[idx(current - 1)];
    const center = foods[idx(current)];
    const right  = foods[idx(current + 1)];

    imgLeft.src   = left.image;
    imgCenter.src = center.image;
    imgRight.src  = right.image;

    titleEl.textContent = center.title;
    descEl.textContent  = center.description;
    priceEl.textContent = center.price;
    badgeEl.textContent = center.badge;

    // Dots active state
    const dots = dotsContainer.querySelectorAll("span");
    dots.forEach(d => d.classList.remove("active"));
    if (dots[current]) dots[current].classList.add("active");
  }

  function animate(direction) {
    if (animating) return;
    animating = true;

    // If DURATION is 0, skip animation classes entirely
    if (DURATION === 0) {
      current = direction === "next" ? idx(current + 1) : idx(current - 1);
      render();
      animating = false;
      return;
    }

    // Animated mode (if you later set DURATION > 0)
    track.classList.add("is-animating");
    track.classList.add(direction === "next" ? "anim-next" : "anim-prev");

    setTimeout(() => {
      current = direction === "next" ? idx(current + 1) : idx(current - 1);

      track.classList.remove("anim-next", "anim-prev", "is-animating");
      render();
      animating = false;
    }, DURATION);
  }

  function next() { animate("next"); }
  function prev() { animate("prev"); }

  // Create dots once
  dotsContainer.innerHTML = "";
  foods.forEach((_, i) => {
    const dot = document.createElement("span");
    dot.addEventListener("click", () => {
      if (animating) return;
      current = i;
      render();
    });
    dotsContainer.appendChild(dot);
  });

  // Button events
  nextBtn.addEventListener("click", next);
  prevBtn.addEventListener("click", prev);

  // Optional: keyboard support
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  });

  // First paint
  render();
})();

/* =========================================================
   BURGER MENU
========================================================= */
(function initBurgerMenu() {
  const burger = document.getElementById("burger");
  const navLinks = document.getElementById("nav-links");

  if (!burger || !navLinks) return;

  burger.addEventListener("click", () => {
    navLinks.classList.toggle("active");
    burger.classList.toggle("active");
    document.body.classList.toggle("menu-open");
  });

  // Close when clicking any link
  navLinks.querySelectorAll("a").forEach(a => {
    a.addEventListener("click", () => {
      navLinks.classList.remove("active");
      burger.classList.remove("active");
      document.body.classList.remove("menu-open");
  });
});

  // Optional: close when clicking outside menu
  document.addEventListener("click", (e) => {
    const clickedInside = navLinks.contains(e.target) || burger.contains(e.target);
    if (!clickedInside) {
      navLinks.classList.remove("active");
      burger.classList.remove("active");
    }
  });
})();

(function rotateVisitBadges(){
  const pills = document.querySelectorAll(".visit-pill--rotate");
  if (!pills.length) return;

  const themes = [
    "theme-red",
    "theme-orange",
    "theme-gold",
    "theme-green",
    "theme-blue"
  ];

  pills.forEach((pill) => {
    const raw = pill.getAttribute("data-badges") || "";
    const badges = raw.split("|").map(s => s.trim()).filter(Boolean);
    if (!badges.length) return;

    let i = 0;

    function updateBadge(){
      // Remove previous themes
      themes.forEach(t => pill.classList.remove(t));

      pill.textContent = badges[i];

      // Apply color based on index
      pill.classList.add(themes[i % themes.length]);
    }

    updateBadge();

    setInterval(() => {
      pill.style.opacity = 0;
      pill.style.transform = "translateY(-8px)";

      setTimeout(() => {
        i = (i + 1) % badges.length;
        updateBadge();

        pill.style.opacity = 1;
        pill.style.transform = "translateY(0)";
      }, 250);

    }, 3500);
  });
})();
