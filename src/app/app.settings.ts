// URL del backend publicado en Render.
// Cuando crees el Web Service en Render, copia aqui su URL (termina en .onrender.com) + /api
const API_RENDER = 'https://upc-grupo05-backend.onrender.com/api';
const API_LOCAL  = 'http://localhost:8091/api';

// Si la pagina se abre en localhost usa el backend local; si no, el de Render
const esLocal = typeof window === 'undefined'
    || ['localhost', '127.0.0.1'].includes(window.location.hostname);

export class AppSettings {

    public static API_ENDPOINT = esLocal ? API_LOCAL : API_RENDER;

 }
