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