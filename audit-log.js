'use strict';
(() => {
  const STORAGE_KEY='mini-client-manager-audit-log-v1';
  const ALLOWED_TYPES=new Set(['CLIENT_CREATED','CLIENT_UPDATED','CLIENT_DELETED']);
  function getAll(){
    try{
      const raw=localStorage.getItem(STORAGE_KEY);
      const entries=raw?JSON.parse(raw):[];
      if(!Array.isArray(entries)) return [];
      return entries.filter(entry=>entry&&typeof entry.timestamp==='string'&&ALLOWED_TYPES.has(entry.type)&&(typeof entry.clientId==='string'||typeof entry.clientId==='number')&&typeof entry.description==='string');
    }catch(error){console.error('Неуспешно зареждане на Audit Log:',error);return [];}
  }
  function record(type,clientId,description){
    if(!ALLOWED_TYPES.has(type)) throw new Error('Непознат тип Audit Log събитие.');
    if(clientId===null||clientId===undefined) throw new Error('Audit Log събитието трябва да има ID на клиент.');
    const entry={timestamp:new Date().toISOString(),type,clientId,description:String(description).slice(0,160)};
    try{const entries=getAll();entries.unshift(entry);localStorage.setItem(STORAGE_KEY,JSON.stringify(entries));return entry;}
    catch(error){console.error('Неуспешно запазване на Audit Log:',error);return null;}
  }
  window.AuditLog=Object.freeze({getAll,record});
})();
