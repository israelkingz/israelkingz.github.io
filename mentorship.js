const P = SITE.program2027;
const $ = (sel) => document.querySelector(sel);

const escapeHtml = (str = "") =>
  String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const whatsappLink = (message) => `https://wa.me/${P.payment.whatsapp}?text=${encodeURIComponent(message)}`;

function render() {
  $("#program-title").textContent = P.title;
  $("#program-flyer").src = P.flyer;

  $("#price-chips").innerHTML = P.prices
    .map((p) => `<span class="price-chip"><strong>${escapeHtml(p.amount)}</strong>${escapeHtml(p.label)}</span>`)
    .join("");

  $("#features").innerHTML = P.features
    .map((f) => `
      <div class="feature reveal">
        <span class="feature-icon">${f.icon}</span>
        <h4>${escapeHtml(f.title)}</h4>
        <p>${escapeHtml(f.text)}</p>
      </div>`)
    .join("");

  $("#pricing-cards").innerHTML = P.prices
    .map((p, i) => `
      <div class="price-card reveal${i === 0 ? " featured" : ""}">
        <span class="price-label">${escapeHtml(p.label)}</span>
        <div class="price-amount gradient-text">${escapeHtml(p.amount)}</div>
        <span class="price-validity">${escapeHtml(P.validity)}</span>
        <ul class="check-list compact">${P.features.map((f) => `<li>${escapeHtml(f.title)}</li>`).join("")}</ul>
        <a href="#register" class="btn btn-primary">Register</a>
      </div>`)
    .join("");

  $("#career-path").innerHTML =
    `<option value="">Select...</option>` + P.careerPaths.map((c) => `<option>${escapeHtml(c)}</option>`).join("");

  $("#bank-name").textContent = P.payment.bank;
  $("#account-number").textContent = P.payment.accountNumber;
  $("#account-name").textContent = P.payment.accountName;
  $("#wa-display").textContent = P.payment.whatsappDisplay;
  $("#whatsapp-btn").href = whatsappLink("Hello Israel, here is my proof of payment for the 2027 Mentorship Membership. My name is ");
  $("#year").textContent = new Date().getFullYear();
}

function setupCareerOther() {
  const select = $("#career-path");
  const wrap = $("#career-other-wrap");
  const input = $("#career-other");
  select.addEventListener("change", () => {
    const other = select.value === "Other";
    wrap.hidden = !other;
    input.required = other;
  });
}

function setupCopy() {
  const btn = $("#copy-account");
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(P.payment.accountNumber);
      btn.textContent = "Copied!";
    } catch {
      btn.textContent = P.payment.accountNumber;
    }
    setTimeout(() => (btn.textContent = "Copy"), 2000);
  });
}

function setupForm() {
  const form = $("#registration-form");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = form.querySelector(".form-status");
    const button = form.querySelector("button[type=submit]");
    const data = Object.fromEntries(new FormData(form));
    if (data._honey) return;
    delete data._honey;
    if (data.career_path === "Other" && data.career_path_other) data.career_path = `Other: ${data.career_path_other}`;
    delete data.career_path_other;

    const fullName = `${data.first_name} ${data.last_name}`.trim();
    const amount = data.residence === "Outside Nigeria" ? P.prices[1].amount : P.prices[0].amount;

    status.className = "form-status";
    status.textContent = "Submitting...";
    button.disabled = true;
    try {
      await FORMS.submit({
        table: "mentorship_registrations",
        row: {
          cohort: "2027",
          first_name: data.first_name,
          last_name: data.last_name,
          gender: data.gender,
          email: data.email,
          phone: data.phone,
          whatsapp: data.whatsapp,
          academic_status: data.academic_status,
          residence: data.residence,
          career_path: data.career_path,
          about: data.about,
          motivation: data.motivation,
          goal_1: data.goal_1,
          goal_2: data.goal_2,
          goal_3: data.goal_3,
          commitment: data.commitment === "Yes",
          fee_due: amount,
        },
        email: { _subject: `2027 Mentorship Registration: ${fullName}`, _replyto: data.email, fee_due: amount, ...data },
      });

      form.hidden = true;
      const success = $("#registration-success");
      success.hidden = false;
      $("#success-name").textContent = data.first_name;
      $("#success-amount").textContent = amount;
      $("#success-whatsapp").href = whatsappLink(
        `Hello Israel, I just registered for the 2027 Mentorship Membership.\nName: ${fullName}\nEmail: ${data.email}\nAmount: ${amount}\nHere is my proof of payment:`
      );
      success.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch {
      const body = Object.entries({ fee_due: amount, ...data }).map(([k, v]) => `${k}: ${v}`).join("\n");
      const mailto = `mailto:${SITE.email}?subject=${encodeURIComponent(`2027 Mentorship Registration: ${fullName}`)}&body=${encodeURIComponent(body)}`;
      status.classList.add("err");
      status.innerHTML = `Couldn't submit right now. <a href="${mailto}">Send your registration by email instead</a>, or message <a href="${whatsappLink("Hello Israel, I'd like to register for the 2027 Mentorship Membership.")}" target="_blank" rel="noopener">${escapeHtml(P.payment.whatsappDisplay)}</a> on WhatsApp.`;
    } finally {
      button.disabled = false;
    }
  });
}

function setupChrome() {
  $("#theme-toggle").addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
  });

  const nav = $("#nav-links");
  $("#menu-btn").addEventListener("click", () => nav.classList.toggle("open"));
  nav.addEventListener("click", (e) => e.target.tagName === "A" && nav.classList.remove("open"));

  const progress = $("#scroll-progress");
  const onScroll = () => {
    $("#navbar").classList.toggle("scrolled", window.scrollY > 10);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const observer = new IntersectionObserver(
    (entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }),
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

render();
setupCareerOther();
setupCopy();
setupForm();
setupChrome();
