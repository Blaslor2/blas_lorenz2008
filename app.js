const travelPackages = [
  { id: 'PKG-BOG-CUN', name: 'Cancún Escape', from: 'Bogotá', to: 'Cancún', days: 4, price: 580 },
  { id: 'PKG-MEX-LIM', name: 'Lima Cultural', from: 'Ciudad de México', to: 'Lima', days: 5, price: 620 },
  { id: 'PKG-GDL-MAD', name: 'Madrid Experience', from: 'Guadalajara', to: 'Madrid', days: 7, price: 1280 },
  { id: 'PKG-CDMX-SJO', name: 'Costa Rica Aventura', from: 'Ciudad de México', to: 'San José', days: 6, price: 810 },
  { id: 'PKG-MTY-PUJ', name: 'Punta Cana Relax', from: 'Monterrey', to: 'Punta Cana', days: 5, price: 760 },
];

const searchForm = document.querySelector('#search-form');
const bookingForm = document.querySelector('#booking-form');
const resultsContainer = document.querySelector('#results');
const packageSelect = document.querySelector('#paquete');
const searchFeedback = document.querySelector('#search-feedback');
const bookingFeedback = document.querySelector('#booking-feedback');

function normalizeValue(value) {
  return value.trim().toLowerCase();
}

function formatCurrency(value) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

function fillPackageSelect(packages) {
  packageSelect.innerHTML = '<option value="">Selecciona una opción</option>';
  packages.forEach((pkg) => {
    const option = document.createElement('option');
    option.value = pkg.id;
    option.textContent = `${pkg.name} (${pkg.from} → ${pkg.to}) - ${formatCurrency(pkg.price)}`;
    packageSelect.append(option);
  });
}

function renderResults(packages) {
  if (!packages.length) {
    resultsContainer.innerHTML = '<p class="result-meta">No encontramos opciones con esos filtros.</p>';
    return;
  }

  resultsContainer.innerHTML = packages
    .map(
      (pkg) => `
      <article class="result-item">
        <h3>${pkg.name}</h3>
        <p class="result-meta">Ruta: ${pkg.from} → ${pkg.to}</p>
        <p class="result-meta">Duración: ${pkg.days} días · Desde ${formatCurrency(pkg.price)}</p>
      </article>
    `,
    )
    .join('');
}

function setFeedback(element, message, type = '') {
  element.classList.remove('success', 'error');
  if (type) {
    element.classList.add(type);
  }
  element.textContent = message;
}

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const originValue = normalizeValue(document.querySelector('#origen').value);
  const destinationValue = normalizeValue(document.querySelector('#destino').value);
  const maxBudget = Number.parseInt(document.querySelector('#presupuesto').value, 10);

  const filteredPackages = travelPackages.filter((pkg) => {
    const matchOrigin = !originValue || normalizeValue(pkg.from).includes(originValue);
    const matchDestination = !destinationValue || normalizeValue(pkg.to).includes(destinationValue);
    const matchBudget = Number.isNaN(maxBudget) || pkg.price <= maxBudget;
    return matchOrigin && matchDestination && matchBudget;
  });

  renderResults(filteredPackages);
  fillPackageSelect(filteredPackages.length ? filteredPackages : travelPackages);

  if (filteredPackages.length) {
    setFeedback(
      searchFeedback,
      `Encontramos ${filteredPackages.length} opción(es) para tu consulta.`,
      'success',
    );
  } else {
    setFeedback(searchFeedback, 'No hay coincidencias. Ajusta los filtros e intenta de nuevo.', 'error');
  }
});

bookingForm.addEventListener('submit', (event) => {
  event.preventDefault();

  if (!bookingForm.checkValidity()) {
    setFeedback(bookingFeedback, 'Completa todos los campos obligatorios para reservar.', 'error');
    bookingForm.reportValidity();
    return;
  }

  const selectedPackageId = packageSelect.value;
  const selectedPackage = travelPackages.find((pkg) => pkg.id === selectedPackageId);

  if (!selectedPackage) {
    setFeedback(
      bookingFeedback,
      'Primero realiza una consulta y selecciona un paquete válido.',
      'error',
    );
    return;
  }

  const bookingData = {
    customer: document.querySelector('#nombre').value.trim(),
    email: document.querySelector('#email').value.trim(),
    phone: document.querySelector('#telefono').value.trim(),
    packageId: selectedPackage.id,
    packageName: selectedPackage.name,
    travelType: document.querySelector('#tipo').value,
    comments: document.querySelector('#comentarios').value.trim(),
    timestamp: new Date().toISOString(),
  };

  localStorage.setItem('lastBooking', JSON.stringify(bookingData));

  setFeedback(
    bookingFeedback,
    `Reservación confirmada para ${bookingData.customer} en el paquete "${bookingData.packageName}". Te enviaremos los detalles a ${bookingData.email}.`,
    'success',
  );

  bookingForm.reset();
});

fillPackageSelect(travelPackages);
renderResults(travelPackages);
