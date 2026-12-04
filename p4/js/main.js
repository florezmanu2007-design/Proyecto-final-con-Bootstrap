/* AURA STUDIO — navegación SPA visual y validación de reserva. */
(() => {
  const views = [...document.querySelectorAll('[data-view]')];
  const viewLinks = [...document.querySelectorAll('[data-view-link]')];
  const menuElement = document.getElementById('mainMenu');

  // Cambia la vista sin recargar y sincroniza navegación superior e inferior.
  function showView(viewName, updateHash = true) {
    const target = views.find(view => view.dataset.view === viewName) || views[0];
    views.forEach(view => {
      const active = view === target;
      view.hidden = !active;
      view.classList.toggle('is-active', active);
    });

    viewLinks.forEach(link => {
      const active = link.dataset.viewLink === target.dataset.view;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    if (updateHash) history.replaceState(null, '', `#${target.dataset.view}`);
    if (menuElement && menuElement.classList.contains('show') && window.bootstrap) {
      bootstrap.Collapse.getOrCreateInstance(menuElement).hide();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  viewLinks.forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    showView(link.dataset.viewLink);
  }));

  window.addEventListener('hashchange', () => {
    const requested = location.hash.replace('#', '');
    if (requested) showView(requested, false);
  });

  const initialView = location.hash.replace('#', '') || 'inicio';
  showView(initialView, false);
  document.getElementById('year').textContent = new Date().getFullYear();

  // Evita fechas anteriores a hoy en el selector de reserva.
  const dateInput = document.getElementById('appointmentDate');
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split('T')[0];
  dateInput.min = localToday;

  // Demo de solicitud: valida localmente y muestra confirmación sin enviar datos.
  const form = document.getElementById('bookingForm');
  const message = document.getElementById('bookingMessage');
  const submitButton = form.querySelector('button[type="submit"]');
  const spinner = submitButton.querySelector('.spinner-border');
  const buttonLabel = submitButton.querySelector('.button-label');

  form.addEventListener('submit', event => {
    event.preventDefault();
    event.stopPropagation();
    form.classList.add('was-validated');
    message.classList.add('d-none');
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(':invalid');
      if (firstInvalid) firstInvalid.focus();
      message.className = 'alert alert-warning mt-3';
      message.textContent = 'Revisa los campos resaltados para continuar.';
      return;
    }

    submitButton.disabled = true;
    spinner.classList.remove('d-none');
    buttonLabel.textContent = 'Preparando solicitud...';

    window.setTimeout(() => {
      const customer = document.getElementById('clientName').value.trim();
      const service = document.getElementById('serviceSelect').value;
      message.className = 'alert alert-success mt-3';
      message.textContent = `¡Gracias, ${customer}! Recibimos tu solicitud para ${service}. Esta es una demostración: el salón debe confirmar la cita contigo.`;
      spinner.classList.add('d-none');
      buttonLabel.textContent = 'Solicitud recibida ✓';
      submitButton.disabled = false;
      form.reset();
      form.classList.remove('was-validated');
    }, 1100);
  });
})();