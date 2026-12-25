document.getElementById("year").textContent = new Date().getFullYear();

// Reveal sections when they enter the viewport.
const revealNodes = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  revealNodes.forEach(node => observer.observe(node));
  // Safety fallback: never leave page content hidden if observation fails.
  window.setTimeout(() => revealNodes.forEach(node => node.classList.add("visible")), 1800);
} else {
  revealNodes.forEach(node => node.classList.add("visible"));
}

// Independent image sliders with automatic rotation every 4 seconds.
document.querySelectorAll("[data-gallery]").forEach(gallery => {
  const slides = [...gallery.querySelectorAll(".slide")];
  const dots = [...gallery.querySelectorAll(".gallery-dots button")];
  let index = Math.max(0, slides.findIndex(slide => slide.classList.contains("active")));
  let autoTimer = null;
  const show = nextIndex => {
    index = (nextIndex + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle("active", i === index));
    dots.forEach((dot, i) => dot.classList.toggle("active", i === index));
  };
  const stopAuto = () => {
    if (autoTimer) window.clearInterval(autoTimer);
    autoTimer = null;
  };
  const startAuto = () => {
    stopAuto();
    if (slides.length < 2 || document.hidden) return;
    autoTimer = window.setInterval(() => {
      if (!gallery.matches(":hover") && !gallery.contains(document.activeElement) &&
          !document.querySelector(".gallery-lightbox.open")) {
        show(index + 1);
      }
    }, 4000);
  };
  const prev = gallery.querySelector(".prev");
  const next = gallery.querySelector(".next");
  prev?.addEventListener("click", () => { show(index - 1); startAuto(); });
  next?.addEventListener("click", () => { show(index + 1); startAuto(); });
  dots.forEach((dot, i) => dot.addEventListener("click", () => { show(i); startAuto(); }));
  gallery.addEventListener("mouseenter", stopAuto);
  gallery.addEventListener("mouseleave", startAuto);
  gallery.addEventListener("focusin", stopAuto);
  gallery.addEventListener("focusout", startAuto);
  document.addEventListener("visibilitychange", () => document.hidden ? stopAuto() : startAuto());
  startAuto();
});

// Category filters and live search.
const filters = [...document.querySelectorAll(".filter")];
const search = document.getElementById("searchInput");
const cards = [...document.querySelectorAll(".product-card")];
let activeFilter = "all";
function updateProducts() {
  const query = search.value.trim().toLowerCase();
  cards.forEach(card => {
    const categoryMatch = activeFilter === "all" || card.dataset.category === activeFilter;
    const searchMatch = !query || (card.dataset.search + " " + card.innerText).toLowerCase().includes(query);
    card.classList.toggle("is-hidden", !(categoryMatch && searchMatch));
  });
  document.querySelectorAll("[data-category-heading]").forEach(heading => {
    const category = heading.dataset.categoryHeading;
    const hasVisibleCards = cards.some(card =>
      card.dataset.category === category && !card.classList.contains("is-hidden")
    );
    heading.classList.toggle("is-hidden", !hasVisibleCards);
  });
}
filters.forEach(button => button.addEventListener("click", () => {
  activeFilter = button.dataset.filter;
  filters.forEach(item => item.classList.toggle("active", item === button));
  updateProducts();
}));
search.addEventListener("input", updateProducts);

// Header navigation links are intentionally removed for a cleaner layout.

/* Click a profile preview to bring it forward and open a centered zoom. */
const previewCards = [...document.querySelectorAll(".showcase-previews .showcase-card")];
const previewLightbox = document.getElementById("previewLightbox");
const previewLightboxImage = previewLightbox?.querySelector(".preview-lightbox-image");
const previewClose = previewLightbox?.querySelector(".preview-close");

function closePreviewZoom() {
  if (!previewLightbox) return;
  previewLightbox.classList.remove("open");
  previewLightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("preview-zoom-open");
}
previewCards.forEach(card => {
  card.addEventListener("click", () => {
    const other = previewCards.find(item => item !== card);
    card.classList.remove("showcase-back", "is-behind");
    card.classList.add("showcase-front", "is-selected");
    if (other) {
      other.classList.remove("showcase-front", "is-selected");
      other.classList.add("showcase-back", "is-behind");
    }
    const image = card.querySelector("img");
    previewLightboxImage.src = image.src;
    previewLightboxImage.alt = image.alt;
    previewLightbox.classList.add("open");
    previewLightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("preview-zoom-open");
  });
});
previewClose?.addEventListener("click", closePreviewZoom);
previewLightbox?.addEventListener("click", event => {
  if (event.target === previewLightbox) closePreviewZoom();
});
previewLightboxImage?.addEventListener("click", event => event.stopPropagation());
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closePreviewZoom();
});


/* Click pe slide-ul curent deschide un zoom central cu buton X. */
const galleryLightbox = document.getElementById("galleryLightbox");
const galleryLightboxStage = galleryLightbox?.querySelector(".gallery-lightbox-stage");
const galleryLightboxClose = galleryLightbox?.querySelector(".gallery-lightbox-close");
let zoomSlides = [];
let zoomIndex = 0;

function renderZoomSlide() {
  if (!galleryLightboxStage || !zoomSlides.length) return;
  galleryLightboxStage.querySelectorAll(".slide").forEach((node, i) => {
    node.classList.toggle("active", i === zoomIndex);
    node.hidden = i !== zoomIndex;
  });
  const prev = galleryLightboxStage.querySelector(".zoom-slide-prev");
  const next = galleryLightboxStage.querySelector(".zoom-slide-next");
  if (prev && next) {
    const multiple = zoomSlides.length > 1;
    prev.hidden = !multiple;
    next.hidden = !multiple;
  }
}
function closeGalleryLightbox() {
  if (!galleryLightbox) return;
  galleryLightbox.classList.remove("open");
  galleryLightbox.setAttribute("aria-hidden", "true");
  galleryLightboxStage.innerHTML = "";
  zoomSlides = [];
  zoomIndex = 0;
  document.body.classList.remove("gallery-zoom-open");
}
function moveZoomSlide(direction) {
  if (zoomSlides.length < 2) return;
  zoomIndex = (zoomIndex + direction + zoomSlides.length) % zoomSlides.length;
  renderZoomSlide();
}
document.querySelectorAll("[data-gallery]").forEach(gallery => {
  gallery.querySelectorAll(".slide").forEach((slide, slideIndex) => {
    slide.addEventListener("click", () => {
      if (!slide.classList.contains("active")) return;
      zoomSlides = [...gallery.querySelectorAll(".slide")].map(item => item.cloneNode(true));
      zoomIndex = slideIndex;
      galleryLightboxStage.innerHTML = "";
      zoomSlides.forEach((item, i) => {
        item.classList.toggle("active", i === zoomIndex);
        item.hidden = i !== zoomIndex;
        galleryLightboxStage.appendChild(item);
      });
      if (zoomSlides.length > 1) {
        const prev = document.createElement("button");
        prev.type = "button";
        prev.className = "zoom-slide-arrow zoom-slide-prev";
        prev.setAttribute("aria-label", "Previous image");
        prev.textContent = "‹";
        prev.addEventListener("click", event => { event.stopPropagation(); moveZoomSlide(-1); });
        const next = document.createElement("button");
        next.type = "button";
        next.className = "zoom-slide-arrow zoom-slide-next";
        next.setAttribute("aria-label", "Next image");
        next.textContent = "›";
        next.addEventListener("click", event => { event.stopPropagation(); moveZoomSlide(1); });
        galleryLightboxStage.append(prev, next);
      }
      galleryLightbox.classList.add("open");
      galleryLightbox.setAttribute("aria-hidden", "false");
      document.body.classList.add("gallery-zoom-open");
      renderZoomSlide();
    });
  });
});
galleryLightboxClose?.addEventListener("click", closeGalleryLightbox);
galleryLightbox?.addEventListener("click", event => {
  if (event.target === galleryLightbox) closeGalleryLightbox();
});
galleryLightboxStage?.addEventListener("click", event => event.stopPropagation());
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeGalleryLightbox();
  if (galleryLightbox?.classList.contains("open") && event.key === "ArrowLeft") moveZoomSlide(-1);
  if (galleryLightbox?.classList.contains("open") && event.key === "ArrowRight") moveZoomSlide(1);
});


/* Atelier signature interactions: scroll progress, ambient particles and subtle card tilt. */
(() => {
  const progress = document.querySelector('.scroll-progress span');
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const value = max > 0 ? (window.scrollY / max) * 100 : 0;
    if (progress) progress.style.width = `${value}%`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  const field = document.querySelector('.particle-field');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (field && !reduced) {
    for (let i = 0; i < 30; i++) {
      const particle = document.createElement('span');
      particle.className = 'atelier-particle';
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.top = `${Math.random() * 110 + 5}%`;
      particle.style.setProperty('--duration', `${11 + Math.random() * 16}s`);
      particle.style.setProperty('--delay', `${-Math.random() * 24}s`);
      particle.style.setProperty('--drift', `${Math.round(Math.random() * 100 - 50)}px`);
      const size = .7 + Math.random() * 1.8;
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      field.appendChild(particle);
    }
  }

  const aura = document.querySelector('.pointer-aura');
  if (aura && window.matchMedia('(hover:hover) and (pointer:fine)').matches && !reduced) {
    window.addEventListener('pointermove', event => {
      aura.style.left = `${event.clientX}px`;
      aura.style.top = `${event.clientY}px`;
      document.body.classList.add('pointer-active');
    }, { passive: true });
    document.addEventListener('pointerleave', () => document.body.classList.remove('pointer-active'));
  }

  if (!reduced && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    document.querySelectorAll('.product-card').forEach(card => {
      card.addEventListener('pointermove', event => {
        if (card.classList.contains('is-hidden')) return;
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        const rotateY = (x - .5) * 3.2;
        const rotateX = (.5 - y) * 3.2;
        card.style.transform = `perspective(1100px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
        card.style.setProperty('--spot-x', `${x * 100}%`);
        card.style.setProperty('--spot-y', `${y * 100}%`);
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }
})();



/* Cinematic starfield and subtle 3D card response */
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;

  const canvas = document.createElement("canvas");
  canvas.id = "atelier-starfield";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  let width = 0, height = 0, stars = [], frame = 0;
  const count = Math.min(95, Math.max(42, Math.round(window.innerWidth / 18)));
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = Array.from({length:count}, () => ({
      x:Math.random()*width, y:Math.random()*height,
      r:.35+Math.random()*1.25, a:.16+Math.random()*.55,
      phase:Math.random()*Math.PI*2, speed:.004+Math.random()*.009
    }));
  };
  const draw = () => {
    ctx.clearRect(0,0,width,height);
    for (const s of stars) {
      s.phase += s.speed;
      const alpha = s.a * (.62 + Math.sin(s.phase)*.38);
      ctx.beginPath();
      ctx.fillStyle = `rgba(246,220,174,${alpha})`;
      ctx.shadowBlur = 9;
      ctx.shadowColor = "rgba(224,183,116,.45)";
      ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    frame = requestAnimationFrame(draw);
  };
  resize();
  window.addEventListener("resize", resize, {passive:true});
  draw();

  if (window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
    document.querySelectorAll(".product-card").forEach(card => {
      card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.setProperty("--tilt-y", `${(x-.5)*5}deg`);
        card.style.setProperty("--tilt-x", `${(.5-y)*5}deg`);
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--tilt-x","0deg");
        card.style.setProperty("--tilt-y","0deg");
      });
    });
  }
})();

// Hero carousel: six profile previews, advancing automatically every 4.5 seconds.
(() => {
 const root=document.querySelector('.hero-carousel'); if(!root)return;
 const slides=[...root.querySelectorAll('.hero-slide')],dots=[...root.querySelectorAll('.hero-slide-dots button')];
 if(!slides.length)return; let current=0,timer;
 const show=i=>{current=(i+slides.length)%slides.length;slides.forEach((s,n)=>s.classList.toggle('is-active',n===current));dots.forEach((d,n)=>{d.classList.toggle('active',n===current);d.setAttribute('aria-current',n===current?'true':'false')})};
 const start=()=>{clearInterval(timer);timer=setInterval(()=>show(current+1),4200)};
 dots.forEach((d,i)=>d.addEventListener('click',()=>{show(i);start()}));
 root.addEventListener('mouseenter',()=>clearInterval(timer));root.addEventListener('mouseleave',start);
 root.addEventListener('focusin',()=>clearInterval(timer));root.addEventListener('focusout',start);show(0);start();
})();
