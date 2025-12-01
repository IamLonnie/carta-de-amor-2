/* ---------- CONFIG / EDITA AQUI ---------- */

/*
  Códigos de desbloqueo y pistas: cámbialos aquí.
  - unlockCode2: código para desbloquear album 2
  - unlockCode3: código para desbloquear album 3
  - hintText2 / hintText3: texto que se mostrará al presionar el foco (edítalo).
*/
const unlockCode2 = "03/08/2007";
const unlockCode3 = "01/11/2024";
const hintText2 = "Pista: Parece que hay una fecha importante. dentro del texto 3/5.";
const hintText3 = "Pista: Oh, creo que hay otra fecha fecha especial en el texto 4/5.";

/* Texto del sticky pos-it (día 1 del calendario). Puedes cambiarlo aquí */
const stickyTextHTML = `<strong>1 de diciembre:</strong>
<p>Felices 13 meses, mi amor. Sigamos aprendiendo y creciendo juntos, sin soltarnos nunca. Te amo 💗</p>`;

/* Rutas a usar (no es necesario cambiarlas si respetas las carpetas que indicaste) */
/* ---------------------------------------- */

document.addEventListener("DOMContentLoaded", () => {
  /* --- inicializaciones globales --- */
  const pages = Array.from(document.querySelectorAll(".page"));
  const totalPages = pages.length;
  let currentPage = 0;
  document.getElementById("totalPages").textContent = totalPages;
  const pageNumEl = document.getElementById("pageNum");

  function showPage(index) {
    pages.forEach((p, i) => {
      if (i === index) p.classList.remove("hidden");
      else p.classList.add("hidden");
    });
    currentPage = index;
    pageNumEl.textContent = (index + 1);
  }
  showPage(0);

  document.getElementById("nextPage").addEventListener("click", () => {
    showPage(Math.min(totalPages - 1, currentPage + 1));
  });
  document.getElementById("prevPage").addEventListener("click", () => {
    showPage(Math.max(0, currentPage - 1));
  });

  /* --- inner paginadores (para paginas 2-4) --- */
  document.querySelectorAll(".inner-pages").forEach(inner => {
    const innerPages = Array.from(inner.querySelectorAll(".inner-page"));
    let idx = 0;
    const prevBtn = inner.querySelector(".prev-inner");
    const nextBtn = inner.querySelector(".next-inner");
    function showInner(i) {
      innerPages.forEach((ip, ii) => ip.classList.toggle("active", ii === i));
      idx = i;
      prevBtn.disabled = (i === 0);
      nextBtn.disabled = (i === innerPages.length - 1);
    }
    prevBtn.addEventListener("click", () => showInner(Math.max(0, idx - 1)));
    nextBtn.addEventListener("click", () => showInner(Math.min(innerPages.length - 1, idx + 1)));
    showInner(0);
  });

  /* --- Calendar Diciembre 2025 --- */
  buildCalendar(12, 2025, document.getElementById("calendar-12-2025"));

  // sticky init
  const sticky = document.getElementById("sticky-note");
  sticky.querySelector(".sticky-content").innerHTML = stickyTextHTML;
  sticky.querySelector(".close-sticky").addEventListener("click", () => sticky.classList.add("hidden"));

  /* --- reproductor de audio --- */
  const audio = document.getElementById("audio");
  const playPause = document.getElementById("playPause");
  const restart = document.getElementById("restart");


  playPause.addEventListener("click", () => {
    if (audio.paused) audio.play();
    else audio.pause();
    updatePlayButton();
  });

  restart.addEventListener("click", () => {
    audio.currentTime = 0;
    audio.play();
    updatePlayButton();
  });

  audio.addEventListener("play", updatePlayButton);
  audio.addEventListener("pause", updatePlayButton);
  function updatePlayButton() { playPause.textContent = audio.paused ? "⏵" : "⏸"; }
  function formatTime(t) {
    if (isNaN(t)) return "0:00";
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }

  /* --- Album desbloqueos --- */
  const album1 = document.getElementById("album-1");
  const album2 = document.getElementById("album-2");
  const album3 = document.getElementById("album-3");
  const unlockBtn2 = document.getElementById("unlock-2");
  const unlockBtn3 = document.getElementById("unlock-3");
  const back1 = document.getElementById("back-1");
  const back2 = document.getElementById("back-2");
  const unlockPanel = document.getElementById("unlock-panel");
  const unlockInput = document.getElementById("unlock-code");
  const submitCode = document.getElementById("submit-code");
  const cancelUnlock = document.getElementById("cancel-unlock");
  const hintBtn = document.getElementById("hint-btn");
  let activeUnlockTarget = null; // "2" or "3"

  // abrir panel de desbloqueo
  unlockBtn2.addEventListener("click", () => openUnlockPanel("2"));
  unlockBtn3.addEventListener("click", () => openUnlockPanel("3"));
  back1.addEventListener("click", () => { album2.classList.add("hidden"); album1.classList.remove("hidden"); });
  back2.addEventListener("click", () => { album3.classList.add("hidden"); album2.classList.remove("hidden"); });

  cancelUnlock.addEventListener("click", () => { closeUnlockPanel(); });
  hintBtn.addEventListener("click", () => {
    if (activeUnlockTarget === "2") alert("Pista: " + hintText2);
    else if (activeUnlockTarget === "3") alert("Pista: " + hintText3);
    else alert("No hay pista disponible.");
  });

  submitCode.addEventListener("click", () => {
    const v = unlockInput.value.trim();
    if (!v) return;
    if (activeUnlockTarget === "2") {
      if (v === unlockCode2) {
        album1.classList.add("hidden");
        album2.classList.remove("hidden");
        closeUnlockPanel();
      } else alert("Código incorrecto. Intenta otra vez.");
    } else if (activeUnlockTarget === "3") {
      if (v === unlockCode3) {
        album2.classList.add("hidden");
        album3.classList.remove("hidden");
        closeUnlockPanel();
      } else alert("Código incorrecto. Intenta otra vez.");
    }
  });

  function openUnlockPanel(target) {
    activeUnlockTarget = target;
    unlockPanel.classList.remove("hidden");
    unlockInput.value = "";
    unlockInput.focus();
  }
  function closeUnlockPanel() {
    activeUnlockTarget = null;
    unlockPanel.classList.add("hidden");
  }

  /* --- play video modal desde thumbnails --- */
  const modal = document.getElementById("mediaModal");
  const mediaHolder = modal.querySelector(".media-holder");
  document.querySelectorAll(".video-thumb, .video-full, .thumbs img").forEach(el => {
    el.addEventListener("click", (e) => {
      // si es una imagen -> mostrar en modal
      if (el.tagName.toLowerCase() === "img") {
        openModal(`<img src="${el.src}" style="max-width:100%; border-radius:8px;" />`);
        return;
      }
      const src = el.dataset.src;
      if (src) {
        openModal(`<video controls autoplay style="width:100%; height:auto; max-height:70vh;"><source src="${src}" type="video/mp4"></video>`);
      }
    });
  });

  modal.querySelector(".close-modal").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  function openModal(html) {
    mediaHolder.innerHTML = html;
    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    modal.classList.add("hidden");
    mediaHolder.innerHTML = "";
    document.body.style.overflow = "";
  }

  /* --- media preview videos (mute loop) --- */
  document.querySelectorAll(".video-thumb video").forEach(v => {
    v.addEventListener("mouseenter", () => v.play());
    v.addEventListener("mouseleave", () => { v.pause(); v.currentTime = 0; });
  });

  /* --- helper: construir calendar --- */
  function buildCalendar(month, year, container) {
    container.innerHTML = "";
    const first = new Date(year, month - 1, 1);
    const startDay = first.getDay(); // 0 sun ... 6 sat
    // días del mes
    const daysInMonth = new Date(year, month, 0).getDate();

    // dpanel: simple iterador para rellenar celdas (mostramos solo el mes)
    // agregar nombres de semana (opcional)
    const weekNames = ["D","L","M","M","J","V","S"];
    weekNames.forEach(n => {
      const h = document.createElement("div"); h.className = "day muted"; h.innerHTML = `<div class="date-num">${n}</div>`;
      container.appendChild(h);
    });

    // calcular padding inicial (siempre empezamos por domingo)
    // crear celdas vacias para los días previos
    for (let i = 0; i < startDay; i++) {
      const empty = document.createElement("div"); empty.className = "day muted";
      container.appendChild(empty);
    }
    // crear días reales
    for (let d = 1; d <= daysInMonth; d++) {
      const cell = document.createElement("div");
      cell.className = "day";
      cell.innerHTML = `<div class="date-num">${d}</div>`;
      // si es día 1: colocar corazón interactivo
      if (d === 1 && month === 12 && year === 2025) {
        const heart = document.createElement("span");
        heart.className = "heart";
        heart.textContent = "❤";
        heart.title = "Ver nota";
        heart.addEventListener("click", () => {
          sticky.classList.remove("hidden");
        });
        cell.appendChild(heart);
      }
      container.appendChild(cell);
    }
  }

}); // DOMContentLoaded end
