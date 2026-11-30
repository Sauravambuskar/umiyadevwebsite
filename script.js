const page = document.body;
const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const contactEmail = "shriumiyamatajipathikashram@gmail.com";
const whatsappNumber = "912749262169";

document.querySelectorAll(".site-footer .footer-grid > div:last-child").forEach((column) => {
  if (column.querySelector(".footer-email")) return;
  const emailLink = document.createElement("a");
  emailLink.className = "footer-email";
  emailLink.href = `mailto:${contactEmail}`;
  emailLink.textContent = contactEmail;
  const timing = column.querySelector("p");
  column.insertBefore(emailLink, timing || null);
});

const contactList = document.querySelector(".contact-list");
if (contactList && !contactList.querySelector("[href^='mailto:']")) {
  const emailRow = document.createElement("div");
  emailRow.innerHTML = `<small>EMAIL</small><a href="mailto:${contactEmail}">${contactEmail}</a>`;
  contactList.insertBefore(emailRow, contactList.children[1] || null);
}

const whatsappLink = document.createElement("a");
whatsappLink.className = "whatsapp-button";
whatsappLink.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Namaste, I would like to enquire about a room at Shri Umiya Mataji Pathikashram, Ambaji.")}`;
whatsappLink.target = "_blank";
whatsappLink.rel = "noopener";
whatsappLink.setAttribute("aria-label", "Enquire on WhatsApp");
whatsappLink.innerHTML = '<b aria-hidden="true">WA</b><span>WhatsApp</span>';
document.body.appendChild(whatsappLink);

document.querySelectorAll("[data-current-year]").forEach((node) => {
  node.textContent = new Date().getFullYear();
});

const setHeaderState = () => header?.classList.toggle("scrolled", window.scrollY > 18);
setHeaderState();
window.addEventListener("scroll", setHeaderState, { passive: true });

menuButton?.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!open));
  navLinks?.classList.toggle("open", !open);
  page.classList.toggle("menu-open", !open);
});

navLinks?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  menuButton?.setAttribute("aria-expanded", "false");
  navLinks.classList.remove("open");
  page.classList.remove("menu-open");
}));

const setLanguage = (language) => {
  const lang = language === "hi" ? "hi" : "en";
  document.documentElement.lang = lang;
  page.dataset.language = lang;
  document.querySelectorAll("[data-en]").forEach((node) => {
    const value = node.dataset[lang];
    if (value) node.textContent = value;
  });
  document.querySelectorAll("[data-en-html]").forEach((node) => {
    const value = node.dataset[`${lang}Html`];
    if (value) node.innerHTML = value;
  });
  document.querySelectorAll("[data-lang]").forEach((button) => {
    const active = button.dataset.lang === lang;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  try { localStorage.setItem("umiya-language", lang); } catch (_) { /* private mode */ }
};

let savedLanguage = "en";
try { savedLanguage = localStorage.getItem("umiya-language") || "en"; } catch (_) { /* private mode */ }
setLanguage(savedLanguage);
document.querySelectorAll("[data-lang]").forEach((button) => {
  button.addEventListener("click", () => setLanguage(button.dataset.lang));
});

const slider = document.querySelector("[data-slider]");
if (slider) {
  const slides = [...slider.querySelectorAll(".hero-slide")];
  const dots = [...slider.querySelectorAll("[data-slide-to]")];
  let activeIndex = 0;
  let timer;
  const showSlide = (index) => {
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const active = slideIndex === activeIndex;
      slide.classList.toggle("active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });
    dots.forEach((dot, dotIndex) => {
      const active = dotIndex === activeIndex;
      dot.classList.toggle("active", active);
      dot.setAttribute("aria-selected", String(active));
    });
  };
  const stopAutoplay = () => window.clearInterval(timer);
  const startAutoplay = () => {
    stopAutoplay();
    if (!prefersReducedMotion.matches) timer = window.setInterval(() => showSlide(activeIndex + 1), 6500);
  };
  slider.querySelector("[data-slide-next]")?.addEventListener("click", () => { showSlide(activeIndex + 1); startAutoplay(); });
  slider.querySelector("[data-slide-prev]")?.addEventListener("click", () => { showSlide(activeIndex - 1); startAutoplay(); });
  dots.forEach((dot) => dot.addEventListener("click", () => { showSlide(Number(dot.dataset.slideTo)); startAutoplay(); }));
  slider.addEventListener("pointerenter", stopAutoplay);
  slider.addEventListener("pointerleave", startAutoplay);
  slider.addEventListener("focusin", stopAutoplay);
  slider.addEventListener("focusout", startAutoplay);
  startAutoplay();
}

const bookingDialog = document.querySelector("[data-booking-dialog]");
document.querySelectorAll("[data-open-booking]").forEach((button) => {
  button.addEventListener("click", () => bookingDialog?.showModal());
});
document.querySelector("[data-close-booking]")?.addEventListener("click", () => bookingDialog?.close());
bookingDialog?.addEventListener("click", (event) => {
  if (event.target === bookingDialog) bookingDialog.close();
});

const bookingForm = document.querySelector("[data-booking-form]");
if (bookingForm) {
  const checkin = bookingForm.elements.checkin;
  const checkout = bookingForm.elements.checkout;
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  const todayString = today.toISOString().split("T")[0];
  checkin.min = todayString;
  checkout.min = todayString;
  checkin.addEventListener("change", () => {
    checkout.min = checkin.value || todayString;
    if (checkout.value && checkout.value <= checkin.value) checkout.value = "";
  });
  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const status = bookingForm.querySelector(".form-status");
    if (checkout.value <= checkin.value) {
      status.textContent = "Check-out must be after check-in.";
      checkout.focus();
      return;
    }
    status.innerHTML = 'Thank you. Please call reception at <a href="tel:+912749262169">+91 2749 262 169</a> to confirm this enquiry and the current room contribution.';
  });
}

const lightbox = document.querySelector("[data-lightbox]");
const lightboxImage = lightbox?.querySelector("img");
const lightboxCaption = lightbox?.querySelector("p");
document.querySelectorAll("[data-gallery-src]").forEach((item) => {
  item.addEventListener("click", () => {
    if (!lightbox || !lightboxImage || !lightboxCaption) return;
    lightboxImage.src = item.dataset.gallerySrc;
    lightboxImage.alt = item.querySelector("img")?.alt || "Gallery image";
    lightboxCaption.textContent = item.dataset.galleryCaption || "";
    lightbox.showModal();
  });
});
document.querySelector("[data-lightbox-close]")?.addEventListener("click", () => lightbox?.close());
lightbox?.addEventListener("click", (event) => { if (event.target === lightbox) lightbox.close(); });

const galleryFilters = [...document.querySelectorAll("[data-gallery-filter]")];
if (galleryFilters.length) {
  const galleryItems = [...document.querySelectorAll("[data-category]")];
  galleryFilters.forEach((filter) => filter.addEventListener("click", () => {
    const category = filter.dataset.galleryFilter;
    galleryFilters.forEach((button) => {
      const active = button === filter;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    galleryItems.forEach((item) => {
      item.hidden = category !== "all" && item.dataset.category !== category;
    });
  }));
}

const contactForm = document.querySelector("[data-contact-form]");
contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const status = contactForm.querySelector(".form-status");
  status.innerHTML = 'This preview does not send messages yet. For a confirmed response, please call <a href="tel:+912749262169">+91 2749 262 169</a>.';
});
