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

  $("#state").innerHTML =
    `<option value="">Select your state...</option>` + P.nigerianStates.map((s) => `<option>${escapeHtml(s)}</option>`).join("");

  $("#bank-name").textContent = P.payment.bank;
  $("#account-number").textContent = P.payment.accountNumber;
  $("#account-name").textContent = P.payment.accountName;
  $("#wa-display").textContent = P.payment.whatsappDisplay;
  $("#whatsapp-btn").href = whatsappLink("Hi Coach Israel, I have just subscribed to the 2027 Mentorship Membership. Here is my proof of payment. My name is ");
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

function setupState() {
  const residence = $("#residence");
  const wrap = $("#state-wrap");
  const select = $("#state");
  residence.addEventListener("change", () => {
    const inNigeria = residence.value === "Nigeria";
    wrap.hidden = !inNigeria;
    select.required = inNigeria;
    if (!inNigeria) select.value = "";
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
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (data._honey) return;
    delete data._honey;
    if (data.career_path === "Other" && data.career_path_other) data.career_path = `Other: ${data.career_path_other}`;
    delete data.career_path_other;

    const fullName = `${data.first_name} ${data.last_name}`.trim();
    const amount = data.residence === "Outside Nigeria" ? P.prices[1].amount : P.prices[0].amount;

    FORMS.submit({ _subject: `2027 Mentorship Registration: ${fullName}`, _replyto: data.email, fee_due: amount, ...data });

    form.hidden = true;
    const success = $("#registration-success");
    success.hidden = false;
    $("#success-name").textContent = data.first_name;
    $("#success-amount").textContent = amount;
    $("#success-whatsapp").href = whatsappLink(
      `Hi Coach Israel, I have just subscribed to the 2027 Mentorship Membership.\nName: ${fullName}\nEmail: ${data.email}\nAmount: ${amount}\nHere is my proof of payment:`
    );
    success.scrollIntoView({ behavior: "smooth", block: "center" });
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
setupState();
setupCopy();
setupForm();
setupChrome();
