/* =========================================================
   Steven & Dylan — Leur Histoire
   Logique : diaporama plein écran, histoire, compte à rebours
   ========================================================= */

(function () {
  "use strict";

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));

  /* -------------------------------------------------
     1. Contenu statique + compte à rebours
  ------------------------------------------------- */
  function initContent() {
    document.title = `${CONFIG.prenom1} & ${CONFIG.prenom2} — Leur Histoire`;
    $("#heroNames").innerHTML = `${CONFIG.prenom1} <span style="color:var(--gold)">&amp;</span> ${CONFIG.prenom2}`;
    $("#pillDate").textContent = CONFIG.slogan + " — " + CONFIG.dateMariageAffichee;
    const heroNote = $("#heroNote");
    if (heroNote) heroNote.textContent = CONFIG.noteAccueil;
    $("#ctaText").textContent = CONFIG.messageCta;
    $("#year").textContent = new Date().getFullYear();

    // Stats
    const now = new Date();
    const jours = Math.max(0, Math.floor((now - new Date(CONFIG.depuis)) / 864e5));
    $("#statDays").textContent = jours.toLocaleString("fr-FR");
    $("#statPhotos").textContent = PHOTOS.length.toLocaleString("fr-FR");
    $("#statChapters").textContent = HISTOIRE.length;

    // Compte à rebours vivant (jours / heures / minutes / secondes)
    const target = new Date(CONFIG.dateMariage + "T15:00:00");
    const tick = () => {
      const diff = target - new Date();
      if (diff <= 0) {
        $("#cdDays").textContent = "0";
        $("#cdHours").textContent = "0";
        $("#cdMins").textContent = "0";
        $("#cdSecs").textContent = "0";
        $("#cdCaption").textContent = "C'est le grand jour — bienvenue à notre mariage !";
        if (heroNote) heroNote.textContent = CONFIG.noteAccueil;
        return;
      }
      const d = Math.floor(diff / 864e5);
      const h = Math.floor((diff % 864e5) / 36e5);
      const m = Math.floor((diff % 36e5) / 6e4);
      const s = Math.floor((diff % 6e4) / 1e3);
      const pad = (n) => String(n).padStart(2, "0");
      $("#cdDays").textContent = d;
      $("#cdHours").textContent = pad(h);
      $("#cdMins").textContent = pad(m);
      $("#cdSecs").textContent = pad(s);
      $("#cdCaption").textContent = `avant le mariage de ${CONFIG.prenom1} & ${CONFIG.prenom2} — ${CONFIG.dateMariageAffichee}`;
      if (heroNote) heroNote.textContent = `${CONFIG.noteAccueil} · Encore ${d} jours avant le grand jour`;
    };
    tick();
    setInterval(tick, 1000);
  }

  /* -------------------------------------------------
     2. Histoire (timeline par étapes de vie)
  ------------------------------------------------- */
  function photoIndex(src) {
    return PHOTOS.findIndex((p) => p.src === src);
  }

  function initTimeline() {
    const wrap = $("#timeline");
    wrap.innerHTML = HISTOIRE.map((ch) => {
      const imgs = (ch.photos || [])
        .map((p) => {
          const i = photoIndex(p);
          return `<img src="${p}" alt="${ch.titre}" loading="lazy" data-idx="${i}">`;
        })
        .join("");
      return `
      <article class="chapter reveal">
        <div class="node" aria-hidden="true">${ch.emoji}</div>
        <div class="chapter-card">
          <span class="chapter-date">${ch.date}</span>
          <h3>${ch.titre}</h3>
          <p>${ch.texte}</p>
          ${imgs ? `<div class="chapter-photos">${imgs}</div>` : ""}
        </div>
      </article>`;
    }).join("");

    // Clic sur une photo de chapitre → diaporama à cette image
    $$(".chapter-photos img").forEach((img) =>
      img.addEventListener("click", () => {
        const idx = parseInt(img.dataset.idx, 10);
        if (idx >= 0) openViewer(idx, "histoire");
      })
    );
  }

  /* -------------------------------------------------
     3. Diaporama plein écran
        → photo, puis la phrase qui monte en douceur
  ------------------------------------------------- */
  const viewer = {
    el: $("#viewer"),
    img: $("#viewerImg"),
    vid: $("#viewerVideo"),
    cap: $("#viewerCaption"),
    counter: $("#viewerCounter"),
    bar: $("#viewerProgress"),
    playBtn: $("#viewerPlay"),
    speedBtn: $("#viewerSpeed"),
    mode: $("#viewerMode"),
    audio: $("#viewerAudio"),
    i: 0,
    playing: false,
    speed: 1,
    timer: null,
    capTimer: null,
    raf: null,
    startedAt: 0,
    duration: 7000,     // temps par photo (laisse le temps de lire la phrase)
    capDelay: 1100,     // délai avant l'apparition de la phrase
    modeName: "Diaporama"
  };

  const audio = $("#bgAudio");

  // Fait apparaître un média en fondu.
  // (le requestAnimationFrame seul peut ne jamais se déclencher si la
  //  page est en arrière-plan : on ajoute un filet de sécurité en setTimeout)
  function reveal(el) {
    const go = () => el.classList.add("shown");
    requestAnimationFrame(go);
    setTimeout(go, 120);
  }

  function showSlide(n) {
    if (!PHOTOS.length) return;
    viewer.i = (n + PHOTOS.length) % PHOTOS.length;
    const p = PHOTOS[viewer.i];

    const isVideo = /\.(mp4|webm|mov)$/i.test(p.src);
    clearTimeout(viewer.capTimer);
    viewer.cap.classList.remove("in");

    if (isVideo) {
      // --- Vidéo : on masque l'image, la musique se coupe le temps de la vidéo
      viewer.img.classList.remove("shown");
      viewer.img.hidden = true;
      musicPauseTemp();
      viewer.vid.hidden = false;
      viewer.vid.src = p.src;
      viewer.vid.muted = false;
      viewer.vid.play().catch(() => {
        viewer.vid.muted = true;                 // si le navigateur bloque le son
        viewer.vid.play().catch(() => {});
      });
      reveal(viewer.vid);
    } else {
      // --- Image en fondu
      viewer.vid.pause();
      viewer.vid.hidden = true;
      viewer.vid.removeAttribute("src");
      viewer.img.hidden = false;
      viewer.img.classList.remove("shown");

      const preload = new Image();
      preload.onload = preload.onerror = () => {
        viewer.img.src = p.src;
        viewer.img.alt = p.phrase || "";
        reveal(viewer.img);
      };
      preload.src = p.src;

      // la musique reprend si elle était active
      if (viewer.audio.checked) musicResume();
    }

    // La phrase apparaît LENTEMENT, après un temps de lecture de l'image
    viewer.capTimer = setTimeout(() => {
      viewer.cap.textContent = p.phrase || "";
      if (p.phrase) viewer.cap.classList.add("in");
    }, viewer.capDelay);

    viewer.counter.textContent = `${viewer.i + 1} / ${PHOTOS.length}`;
    restartTimer();
  }

  function restartTimer() {
    clearTimeout(viewer.timer);
    cancelAnimationFrame(viewer.raf);
    if (!viewer.playing) { viewer.bar.style.width = "0%"; return; }
    const dur = viewer.duration / viewer.speed;
    viewer.startedAt = performance.now();

    const tick = (t) => {
      const pct = Math.min(100, ((t - viewer.startedAt) / dur) * 100);
      viewer.bar.style.width = pct + "%";
      if (pct < 100) viewer.raf = requestAnimationFrame(tick);
    };
    viewer.raf = requestAnimationFrame(tick);
    viewer.timer = setTimeout(() => showSlide(viewer.i + 1), dur);
  }

  function setPlaying(on) {
    viewer.playing = on;
    $(".ic-play", viewer.playBtn).hidden = on;
    $(".ic-pause", viewer.playBtn).hidden = !on;
    if (viewer.vid && !viewer.vid.hidden) { if (on) viewer.vid.play().catch(() => {}); else viewer.vid.pause(); }
    restartTimer();
  }

  function openViewer(idx, mode) {
    if (!PHOTOS.length) return;
    viewer.modeName = mode === "histoire" ? "Notre histoire" : "Diaporama";
    viewer.mode.textContent = viewer.modeName;

    viewer.el.hidden = false;
    document.body.style.overflow = "hidden";
    showSlide(Number.isInteger(idx) ? idx : 0);
    setPlaying(true);
    viewer.audio.checked = musicWanted;   // la volonté de l'utilisateur, pas l'état instantané
    $("#viewerClose").focus();
  }

  function closeViewer() {
    viewer.el.hidden = true;
    document.body.style.overflow = "";
    setPlaying(false);
    viewer.vid.pause();
    viewer.vid.hidden = true;
    viewer.vid.removeAttribute("src");
    // la musique continue de jouer en arrière-plan
  }

  function syncAudio() {
    if (viewer.audio.checked) musicPlay();
    else musicPause();
  }

  /* -------------------------------------------------
     Musique de fond — Lady Gaga "Bad Romance"
     Deux modes :
       • YouTube (légal, officiel) si CONFIG.musiqueYouTube
       • fichier local photos/... sinon
     Les navigateurs interdisent le lancement au chargement
     sans geste : on lance au premier clic / scroll / touche.
  ------------------------------------------------- */
  let ytPlayer = null;
  let ytReady = false;
  let gestureDone = false;   // un geste utilisateur a eu lieu
  let musicWanted = true;    // la musique doit tourner

  function musicIsPlaying() {
    if (CONFIG.musiqueYouTube && ytReady && ytPlayer && ytPlayer.getPlayerState) {
      try { return ytPlayer.getPlayerState() === 1; } catch (e) { return false; }
    }
    return !!audio && !audio.paused;
  }

  function musicPlay() {
    musicWanted = true;
    if (CONFIG.musiqueYouTube) {
      if (ytReady) { try { ytPlayer.playVideo(); } catch (e) {} }
      return;                                  // sinon : lancé au onReady
    }
    if (CONFIG.musique) audio.play().catch(() => {});
  }

  function musicPause() {
    musicWanted = false;
    if (CONFIG.musiqueYouTube) {
      if (ytReady) { try { ytPlayer.pauseVideo(); } catch (e) {} }
      return;
    }
    audio.pause();
  }

  // Coupure ponctuelle (le temps d'une vidéo du diapo) — sans changer la volonté
  function musicPauseTemp() {
    if (CONFIG.musiqueYouTube) {
      if (ytReady) { try { ytPlayer.pauseVideo(); } catch (e) {} }
      return;
    }
    audio.pause();
  }

  function musicResume() {
    if (!musicWanted) return;
    if (CONFIG.musiqueYouTube) {
      if (ytReady) { try { ytPlayer.playVideo(); } catch (e) {} }
      return;
    }
    if (CONFIG.musique) audio.play().catch(() => {});
  }

  function initMusic() {
    if (!CONFIG.musique) return;

    if (CONFIG.musiqueYouTube) {
      // --- Lecteur YouTube officiel (nécessite une connexion internet)
      window.onYouTubeIframeAPIReady = function () {
        const holder = document.createElement("div");
        holder.style.cssText = "position:fixed;left:-9999px;top:0;width:240px;height:60px;opacity:0;pointer-events:none";
        document.body.appendChild(holder);
        ytPlayer = new YT.Player(holder, {
          videoId: CONFIG.musiqueYouTube,
          playerVars: { autoplay: 0, controls: 0, loop: 1, playlist: CONFIG.musiqueYouTube, playsinline: 1, disablekb: 1 },
          events: {
            onReady: function (e) {
              ytReady = true;
              try { e.target.setVolume(50); } catch (err) {}
              if (gestureDone && musicWanted) musicPlay();
            },
            onStateChange: function (e) {
              if (e.data === YT.PlayerState.ENDED) { try { e.target.playVideo(); } catch (err) {} }
            }
          }
        });
      };
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    } else {
      // --- Fichier local (mode hors ligne)
      audio.src = "photos/" + (CONFIG.fichierMusique || "musique.mp3");
      audio.loop = true;
      audio.volume = 0.55;
    }

    // Petites fonctions de test accessibles depuis la console
    window.__musique = {
      jouer: musicPlay,
      couper: musicPause,
      enLecture: musicIsPlaying,
      prete: () => ytReady
    };

    // Le navigateur exige un geste : on lance dès le premier
    const boot = () => {
      if (gestureDone) return;
      gestureDone = true;
      musicPlay();
    };
    ["click", "touchstart", "keydown", "wheel", "scroll"].forEach((ev) =>
      window.addEventListener(ev, boot, { passive: true })
    );
  }

  function initViewer() {
    viewer.playBtn.addEventListener("click", () => setPlaying(!viewer.playing));
    $("#viewerClose").addEventListener("click", closeViewer);
    $("#viewerPrev").addEventListener("click", () => showSlide(viewer.i - 1));
    $("#viewerNext").addEventListener("click", () => showSlide(viewer.i + 1));

    viewer.speedBtn.addEventListener("click", () => {
      const steps = [1, 1.5, 2, 0.5];
      viewer.speed = steps[(steps.indexOf(viewer.speed) + 1) % steps.length];
      viewer.speedBtn.textContent = "×" + viewer.speed;
      restartTimer();
    });

    viewer.audio.addEventListener("change", syncAudio);
    $(".viewer-bg", viewer.el).addEventListener("click", closeViewer);

    // Clavier
    document.addEventListener("keydown", (e) => {
      if (viewer.el.hidden) return;
      if (e.key === "Escape") closeViewer();
      else if (e.key === "ArrowRight") showSlide(viewer.i + 1);
      else if (e.key === "ArrowLeft") showSlide(viewer.i - 1);
      else if (e.key === " ") { e.preventDefault(); setPlaying(!viewer.playing); }
    });

    // Swipe tactile
    let x0 = null;
    viewer.el.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    viewer.el.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 55) showSlide(viewer.i + (dx < 0 ? 1 : -1));
      x0 = null;
    }, { passive: true });

    // Boutons "lancer la diapo"
    ["#navDiapo", "#footDiapo", "#finalDiapo"].forEach((sel) => {
      const el = $(sel);
      if (el) el.addEventListener("click", (e) => { e.preventDefault(); openViewer(0, "diapo"); });
    });

    // Petites fonctions de test (console : __diapo.aller(60))
    window.__diapo = {
      aller: (n) => showSlide(n),
      jouer: () => setPlaying(true),
      pause: () => setPlaying(false),
      total: () => PHOTOS.length
    };
  }

  /* -------------------------------------------------
     4. Interface : header, menu, reveal, halo
  ------------------------------------------------- */
  function initUI() {
    const header = $("#header");
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const burger = $("#burger");
    const menu = $("#mobileMenu");
    burger.addEventListener("click", () => {
      const open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
    });
    $$("#mobileMenu a").forEach((a) =>
      a.addEventListener("click", () => { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); })
    );

    // Apparition au défilement
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); } }),
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    const observeReveals = () => $$(".reveal:not(.visible)").forEach((el) => io.observe(el));
    observeReveals();
    setTimeout(observeReveals, 300);

    // Halo doré sur les cartes
    $$(".card").forEach((card) =>
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      })
    );
  }

  /* -------------------------------------------------
     Init
  ------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    initContent();
    initTimeline();
    initViewer();
    initMusic();
    initUI();
  });
})();
