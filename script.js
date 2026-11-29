
'use strict';

const STORAGE_KEY = 'mini-client-manager-clients-v1';

const starterClients = [
  { id: 1, name: 'Мария Николова', company: 'Bright Studio', email: 'maria@brightstudio.example', status: 'Активен' },
  { id: 2, name: 'Иван Петров', company: 'Nova Creative', email: 'ivan@novacreative.example', status: 'Активен' },
  { id: 3, name: 'Елена Георгиева', company: 'Green Leaf Co.', email: 'elena@greenleaf.example', status: 'Изчаква' },
  { id: 4, name: 'Георги Димитров', company: 'Pixel Works', email: 'georgi@pixelworks.example', status: 'Активен' },
  { id: 5, name: 'Николай Иванов', company: 'Urban Nest', email: 'nikolay@urbannest.example', status: 'Активен' }
];

const tableBody = document.querySelector('#client-table');
const modalBackdrop = document.querySelector('#modal-backdrop');
const form = document.querySelector('#client-form');
const searchInput = document.querySelector('#search-input');

let clients = loadClients();
let editingClientId = null;
let toastTimer;

function loadClients() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [...starterClients];
  } catch (error) {
    console.warn('Неуспешно зареждане на локалните данни:', error);
    return [...starterClients];
  }
}

function saveClients() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clients));
  } catch (error) {
    console.error('Неуспешно запазване на клиентите:', error);
    showToast('Данните не можаха да бъдат запазени.');
  }
}

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2)
    .map(part => part[0])
    .join('')
    .toLocaleUpperCase('bg-BG');
}

function renderClients() {
  const query = searchInput.value.trim().toLocaleLowerCase('bg-BG');

  const filtered = clients.filter(client =>
    [client.name, client.company, client.email].some(value =>
      value.toLocaleLowerCase('bg-BG').includes(query)
    )
  );

  tableBody.replaceChildren();

  filtered.forEach((client, index) => {
    const row = document.createElement('tr');

    const nameCell = document.createElement('td');
    const identity = document.createElement('div');
    identity.className = 'client-cell';

    const avatar = document.createElement('span');
    avatar.className = `client-avatar tone-${index % 5}`;
    avatar.textContent = initials(client.name);

    const name = document.createElement('span');
    name.textContent = client.name;

    identity.append(avatar, name);
    nameCell.append(identity);

    const companyCell = document.createElement('td');
    companyCell.textContent = client.company;

    const emailCell = document.createElement('td');
    emailCell.className = 'email-cell';
    emailCell.textContent = client.email;

    const statusCell = document.createElement('td');
    const status = document.createElement('span');
    status.className = `status ${client.status === 'Активен' ? 'active' : 'pending'}`;
    status.textContent = client.status;
    statusCell.append(status);

    const actionsCell = document.createElement('td');
    actionsCell.className = 'row-actions';

    // Бутон за редактиране
    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.className = 'edit-button';
    editButton.textContent = 'Редактирай';
    editButton.setAttribute('aria-label', `Редактирай ${client.name}`);
    editButton.addEventListener('click', () => editClient(client.id));

    // Бутон за изтриване
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.textContent = '⌫';
    deleteButton.setAttribute('aria-label', `Изтрий ${client.name}`);
    deleteButton.title = 'Изтрий клиента';
    deleteButton.addEventListener('click', () => deleteClient(client.id));

    actionsCell.append(editButton, deleteButton);

    row.append(nameCell, companyCell, emailCell, statusCell, actionsCell);
    tableBody.append(row);
  });

  document.querySelector('#empty-state').hidden = filtered.length !== 0;
  document.querySelector('#total-clients').textContent = clients.length;
  document.querySelector('#active-clients').textContent =
    clients.filter(client => client.status === 'Активен').length;
  document.querySelector('#nav-count').textContent = clients.length;
  document.querySelector('#results-label').textContent =
    `Показани ${filtered.length} от ${clients.length} клиента`;
}

function openModal() {
  editingClientId = null;
  form.reset();

  document.querySelector('#modal-eyebrow').textContent = 'НОВ КОНТАКТ';
  document.querySelector('#modal-title').textContent = 'Добави клиент';
  document.querySelector('#modal-description').textContent =
    'Попълни данните, за да добавиш клиент.';
  document.querySelector('#submit-client-button').textContent = '＋ Запази клиента';
  document.querySelector('#form-error').textContent = '';

  modalBackdrop.hidden = false;
  document.querySelector('#client-name').focus();
}

function editClient(id) {
  const client = clients.find(item => item.id === id);
  if (!client) return;

  editingClientId = id;

  document.querySelector('#client-name').value = client.name;
  document.querySelector('#client-company').value = client.company;
  document.querySelector('#client-email').value = client.email;

  document.querySelector('#modal-eyebrow').textContent = 'РЕДАКЦИЯ НА КОНТАКТ';
  document.querySelector('#modal-title').textContent = 'Редактирай клиент';
  document.querySelector('#modal-description').textContent =
    'Промени необходимите данни и запази.';
  document.querySelector('#submit-client-button').textContent = '✓ Запази промените';
  document.querySelector('#form-error').textContent = '';

  modalBackdrop.hidden = false;
  document.querySelector('#client-name').focus();
}

function closeModal() {
  modalBackdrop.hidden = true;
  form.reset();
  editingClientId = null;
  document.querySelector('#form-error').textContent = '';
}

function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2600);
}

function addClient(event) {
  event.preventDefault();

  const formData = new FormData(form);

  const name = String(formData.get('name')).trim();
  const company = String(formData.get('company')).trim();
  const email = String(formData.get('email')).trim().toLowerCase();

  const errorBox = document.querySelector('#form-error');

  if (!name || !company || !email) {
    errorBox.textContent = 'Моля, попълни всички полета.';
    return;
  }

  const emailAlreadyUsed = clients.some(client =>
    client.email.toLowerCase() === email &&
    client.id !== editingClientId
  );

  if (emailAlreadyUsed) {
    errorBox.textContent = 'Вече има клиент с този имейл адрес.';
    return;
  }

  // Запазване на редактиран клиент
  if (editingClientId !== null) {
    clients = clients.map(client =>
      client.id === editingClientId
        ? { ...client, name, company, email }
        : client
    );

    saveClients();
    window.AuditLog.record('CLIENT_UPDATED', editingClientId, 'Данните на клиента бяха редактирани.');
    renderClients();
    renderAuditLog();
    closeModal();
    showToast('Промените бяха запазени успешно.');
    return;
  }

  // Добавяне на нов клиент
  const newClient = { id: Date.now(), name, company, email, status: 'Активен' };
  clients.unshift(newClient);

  saveClients();
  window.AuditLog.record('CLIENT_CREATED', newClient.id, 'Създаден е нов клиент.');
  searchInput.value = '';
  renderClients();
  renderAuditLog();
  closeModal();
  showToast('Клиентът беше добавен успешно.');
}

function deleteClient(id) {
  const client = clients.find(item => item.id === id);
  if (!client) return;

  if (!window.confirm(`Сигурен ли си, че искаш да изтриеш ${client.name}?`)) {
    return;
  }

  clients = clients.filter(item => item.id !== id);

  saveClients();
  window.AuditLog.record('CLIENT_DELETED', id, 'Клиентът беше изтрит.');
  renderClients();
  renderAuditLog();
  showToast('Клиентът беше изтрит.');
}

document.querySelector('#open-modal').addEventListener('click', openModal);
document.querySelector('#close-modal').addEventListener('click', closeModal);
document.querySelector('#cancel-modal').addEventListener('click', closeModal);

modalBackdrop.addEventListener('click', event => {
  if (event.target === modalBackdrop) closeModal();
});

form.addEventListener('submit', addClient);
searchInput.addEventListener('input', renderClients);

document.querySelector('#clear-search').addEventListener('click', () => {
  searchInput.value = '';
  renderClients();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !modalBackdrop.hidden) {
    closeModal();
  }
});

document.querySelector('#today-label').textContent =
  new Intl.DateTimeFormat('bg-BG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date());

renderClients();

function renderAuditLog() {
  const typeFilter=document.querySelector('#audit-type-filter').value;
  const dateFilter=document.querySelector('#audit-date-filter').value;
  const entries=window.AuditLog.getAll().filter(entry=>
    (!typeFilter || entry.type===typeFilter) &&
    (!dateFilter || entry.timestamp.slice(0,10)===dateFilter)
  );
  const body=document.querySelector('#audit-table-body');
  body.replaceChildren();
  entries.forEach(entry=>{
    const row=document.createElement('tr');
    const dateCell=document.createElement('td');
    dateCell.textContent=new Date(entry.timestamp).toLocaleString('bg-BG',{timeZone:'UTC',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
    const typeCell=document.createElement('td'); typeCell.textContent=entry.type;
    const idCell=document.createElement('td'); idCell.textContent=String(entry.clientId);
    const descriptionCell=document.createElement('td'); descriptionCell.textContent=entry.description;
    row.append(dateCell,typeCell,idCell,descriptionCell); body.append(row);
  });
  document.querySelector('#audit-empty-state').hidden=entries.length!==0;
  document.querySelector('#audit-results-label').textContent=`${entries.length} ${entries.length===1?'събитие':'събития'}`;
}
function navigateToPage() {
  const showAudit=window.location.hash==='#audit-log';
  document.querySelector('#overview-heading').hidden=showAudit;
  document.querySelector('#overview-stats').hidden=showAudit;
  document.querySelector('#clients').hidden=showAudit;
  document.querySelector('#audit-log').hidden=!showAudit;
  document.querySelector('#page-footer').hidden=showAudit;
  document.querySelectorAll('.nav-link').forEach(link=>link.classList.toggle('active',link.getAttribute('href')===(showAudit?'#audit-log':'#overview')));
  document.querySelector('.breadcrumb strong').textContent=showAudit?'Audit Log':'Табло';
  if(showAudit) renderAuditLog();
}
document.querySelector('#audit-type-filter').addEventListener('change',renderAuditLog);
document.querySelector('#audit-date-filter').addEventListener('change',renderAuditLog);
document.querySelector('#clear-audit-filters').addEventListener('click',()=>{
  document.querySelector('#audit-type-filter').value='';
  document.querySelector('#audit-date-filter').value='';
  renderAuditLog();
});
window.addEventListener('hashchange',navigateToPage);
renderAuditLog();
navigateToPage();
