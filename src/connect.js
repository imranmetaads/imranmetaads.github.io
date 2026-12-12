/* Choose a service before moving into the existing brief form. */
const shortcuts = document.querySelector('[data-connect-brief]');
const brief = document.querySelector('#brief-form');
if (shortcuts && brief) {
  const services = [...brief.querySelectorAll('input[name="service"]')];
  shortcuts.hidden = false;
  shortcuts.addEventListener('click', event => {
    const link = event.target.closest('[data-brief-topic]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const service = services.find(input => input.value === link.dataset.briefTopic);
    if (!service) return;
    service.checked = true;
    service.dispatchEvent(new Event('change', {bubbles: true}));
    const field = brief.querySelector('[name="brand"]');
    requestAnimationFrame(() => field?.focus({preventScroll: true}));
  });
}
