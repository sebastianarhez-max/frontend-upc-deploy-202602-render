import { RenderMode, ServerRoute } from '@angular/ssr';

// Para publicarlo como sitio estatico en Render todas las paginas se dibujan en el navegador
// (Client). Asi el build no intenta llamar al backend ni pre-renderizar paginas.
export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    renderMode: RenderMode.Client
  }
];
