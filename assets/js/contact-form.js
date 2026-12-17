const contactForm = document.querySelector("[data-contact-form]");

if (contactForm instanceof HTMLFormElement) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(contactForm);
    const service = String(formData.get("service"));
    const message = [
      `Meno: ${String(formData.get("name"))}`,
      `E-mail: ${String(formData.get("email"))}`,
      `Téma: ${service}`,
      "",
      String(formData.get("message")),
    ].join("\n");
    const subject = `Spolupráca – ${service}`;

    // Safe mailto fallback until a Google Apps Script endpoint is deployed.
    window.location.href = `mailto:kabkapd@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  });
}
