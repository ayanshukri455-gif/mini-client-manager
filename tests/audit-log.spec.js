import { test, expect } from '@playwright/test';
const key='mini-client-manager-audit-log-v1';
test.beforeEach(async({page})=>{await page.goto('/');});
async function addClient(page,{name,company,email}){
  await page.locator('#open-modal').click();
  await page.getByLabel('Име и фамилия').fill(name);
  await page.getByLabel('Фирма').fill(company);
  await page.getByLabel('Имейл адрес').fill(email);
  await page.getByRole('button',{name:/Запази клиента/}).click();
}
async function openAudit(page){await page.getByRole('link',{name:/Audit Log/}).click();await expect(page.locator('#audit-log')).toBeVisible();}
test('записва CLIENT_CREATED с UTC дата, ID и описание без чувствителни данни',async({page})=>{
  await addClient(page,{name:'Audit Test User',company:'Private Company',email:'private.audit@example.com'});
  const entries=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  expect(entries).toHaveLength(1);expect(entries[0].type).toBe('CLIENT_CREATED');expect(entries[0].clientId).toBeTruthy();
  expect(Number.isNaN(Date.parse(entries[0].timestamp))).toBe(false);expect(entries[0].timestamp).toMatch(/Z$/);
  expect(entries[0].description).toBeTruthy();expect(JSON.stringify(entries)).not.toContain('private.audit@example.com');expect(JSON.stringify(entries)).not.toContain('Private Company');
  await openAudit(page);await expect(page.locator('#audit-table-body')).toContainText('CLIENT_CREATED');
});
test('записва CLIENT_UPDATED при редактиране',async({page})=>{
  const row=page.locator('#client-table tr').filter({hasText:'maria@brightstudio.example'});
  await row.getByRole('button',{name:'Редактирай Мария Николова'}).click();
  await page.getByLabel('Име и фамилия').fill('Мария Променена');await page.getByRole('button',{name:/Запази промените/}).click();
  const entries=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  expect(entries[0].type).toBe('CLIENT_UPDATED');expect(entries[0].clientId).toBe(1);
});
test('записва CLIENT_DELETED при изтриване',async({page})=>{
  page.on('dialog',dialog=>dialog.accept());
  const row=page.locator('#client-table tr').filter({hasText:'maria@brightstudio.example'});
  await row.getByRole('button',{name:'Изтрий Мария Николова'}).click();
  const entries=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  expect(entries[0].type).toBe('CLIENT_DELETED');expect(entries[0].clientId).toBe(1);
});
test('запазва Audit Log след презареждане',async({page})=>{
  await addClient(page,{name:'Persistent Audit',company:'History Ltd',email:'history@example.com'});await page.reload();
  const entries=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  expect(entries).toHaveLength(1);expect(entries[0].type).toBe('CLIENT_CREATED');
});
test('филтрира събитията по тип и дата',async({page})=>{
  await addClient(page,{name:'Filter Audit',company:'Filter Ltd',email:'filter.audit@example.com'});await openAudit(page);
  await page.locator('#audit-type-filter').selectOption('CLIENT_CREATED');await expect(page.locator('#audit-table-body tr')).toHaveCount(1);
  const utcDate=await page.evaluate(k=>JSON.parse(localStorage.getItem(k))[0].timestamp.slice(0,10),key);
  await page.locator('#audit-date-filter').fill(utcDate);await expect(page.locator('#audit-table-body tr')).toHaveCount(1);
  await page.locator('#audit-type-filter').selectOption('CLIENT_DELETED');await expect(page.locator('#audit-table-body tr')).toHaveCount(0);
  await expect(page.locator('#audit-empty-state')).toBeVisible();
});
