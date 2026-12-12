document.addEventListener("DOMContentLoaded", () => {
  const screens = document.querySelectorAll(".screen");
  const switchButtons = document.querySelectorAll(".switch-btn");
  const userBadge = document.getElementById("currentUserBadge");

  function showScreen(targetId, jobTitle = null) {
    screens.forEach((screen) => {
      screen.classList.toggle("active", screen.id === targetId);
    });

    switchButtons.forEach((btn) => {
      const isMatch = btn.dataset.target === targetId;
      btn.classList.toggle("active", isMatch);
      if (isMatch && btn.dataset.user) {
        userBadge.textContent = `Perfil: ${btn.dataset.user}`;
      }
    });

    if (jobTitle) {
      const titleEl = document.getElementById("selectedJobTitle");
      if (titleEl) {
        titleEl.textContent = `Postulación: ${jobTitle}`;
      }
      resetWizard();
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Navegación superior entre las 3 pantallas
  switchButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      showScreen(btn.dataset.target);
    });
  });

  // Botones internos que navegan entre pantallas (como en el prototipo de Figma)
  document.querySelectorAll("[data-go]").forEach((el) => {
    el.addEventListener("click", () => {
      showScreen(el.dataset.go, el.dataset.job || null);
    });
  });

  // Pantalla 1: Mostrar/ocultar explicación de IA
  document.querySelectorAll(".toggle-ia").forEach((btn) => {
    btn.addEventListener("click", () => {
      const body = btn.closest(".ia-explain-box").querySelector(".ia-explain-body");
      const isHidden = body.classList.toggle("hidden");
      btn.textContent = isHidden ? "Mostrar detalle" : "Ocultar detalle";
    });
  });

  // Pantalla 1: Filtros rápidos
  const chips = document.querySelectorAll(".chip");
  const jobCards = document.querySelectorAll(".job-card");

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      const filter = chip.dataset.filter;

      jobCards.forEach((card) => {
        if (filter === "all" || card.dataset.tags.includes(filter)) {
          card.style.display = "block";
        } else {
          card.style.display = "none";
        }
      });
    });
  });

  // Pantalla 1: Control del usuario (No es relevante / Guardar)
  let savedCount = 1;
  const savedCountEl = document.getElementById("savedCount");

  document.querySelectorAll(".dismiss-job").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".job-card");
      card.style.opacity = "0.45";
      btn.textContent = "Ocultada por ti";
      btn.disabled = true;
    });
  });

  document.querySelectorAll(".save-job").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!btn.dataset.saved) {
        btn.dataset.saved = "true";
        savedCount += 1;
        savedCountEl.textContent = savedCount;
        btn.textContent = "✔ Guardada";
      }
    });
  });

  // Búsqueda rápida en tiempo real
  const globalSearch = document.getElementById("globalSearch");
  globalSearch.addEventListener("input", (e) => {
    const query = e.target.value.toLowerCase().trim();
    jobCards.forEach((card) => {
      const text = card.textContent.toLowerCase();
      card.style.display = text.includes(query) ? "block" : "none";
    });
  });

  // Pantalla 2: Editar criterios de IA
  const editCriteriaBtn = document.getElementById("editCriteriaBtn");
  const criteriaPanel = document.getElementById("criteriaPanel");
  editCriteriaBtn.addEventListener("click", () => {
    criteriaPanel.classList.toggle("hidden");
  });

  // Pantalla 3: Controles de accesibilidad (tamaño de fuente, alto contraste y voz)
  let currentFontPx = 16;
  const updateFontSize = () => {
    document.documentElement.style.setProperty("--font-scale", `${currentFontPx}px`);
  };

  document.getElementById("fontInc").addEventListener("click", () => {
    if (currentFontPx < 21) {
      currentFontPx += 1;
      updateFontSize();
    }
  });

  document.getElementById("fontDec").addEventListener("click", () => {
    if (currentFontPx > 14) {
      currentFontPx -= 1;
      updateFontSize();
    }
  });

  document.getElementById("fontReset").addEventListener("click", () => {
    currentFontPx = 16;
    updateFontSize();
  });

  document.getElementById("contrastToggle").addEventListener("click", (e) => {
    const active = document.body.classList.toggle("high-contrast");
    e.target.textContent = active ? "Contraste Estándar" : "Alto Contraste";
  });

  document.getElementById("voiceBtn").addEventListener("click", () => {
    const notice = document.getElementById("voiceNotice");
    const message =
      "Hola Camila, revisa tus datos básicos y presiona Siguiente para continuar con tu postulación.";
    notice.textContent = `🔊 Leyendo en voz alta: "${message}"`;

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(message);
      utterance.lang = "es-PE";
      window.speechSynthesis.speak(utterance);
    }
  });

  // Pantalla 3: Flujo guiado de 3 pasos
  let currentStep = 1;
  const nextStepBtn = document.getElementById("nextStepBtn");
  const feedbackMessage = document.getElementById("feedbackMessage");

  function renderWizardStep() {
    for (let i = 1; i <= 3; i++) {
      document.getElementById(`form-step-${i}`).classList.toggle("active", i === currentStep);
      document.getElementById(`step-ind-${i}`).classList.toggle("active", i <= currentStep);
    }

    if (currentStep === 1) {
      nextStepBtn.textContent = "Siguiente: Revisar Requisitos →";
    } else if (currentStep === 2) {
      nextStepBtn.textContent = "Siguiente: Confirmar Envío →";
    } else {
      const name = document.getElementById("fullName").value;
      const email = document.getElementById("email").value;
      const availability = document.getElementById("availability").value;
      document.getElementById("summaryText").textContent =
        `Postulante: ${name} · Correo: ${email} · Disponibilidad: ${availability}`;
      nextStepBtn.textContent = "Confirmar y Enviar Postulación ✔";
    }
  }

  function resetWizard() {
    currentStep = 1;
    feedbackMessage.classList.add("hidden");
    renderWizardStep();
  }

  nextStepBtn.addEventListener("click", () => {
    if (currentStep < 3) {
      currentStep += 1;
      renderWizardStep();
    } else {
      feedbackMessage.textContent =
        "✔ Postulación enviada con éxito (Código #4830). Puedes hacer seguimiento o retirar tus datos en cualquier momento.";
      feedbackMessage.classList.remove("hidden");
    }
  });

  document.getElementById("saveDraftBtn").addEventListener("click", () => {
    feedbackMessage.textContent = "💾 Borrador guardado localmente en tu sesión.";
    feedbackMessage.classList.remove("hidden");
  });
});