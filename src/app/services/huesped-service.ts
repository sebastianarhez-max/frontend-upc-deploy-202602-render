import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppSettings } from '../app.settings';
import { Huesped } from '../models/huesped';
import { HuespedTipo } from '../models/huespedTipo';
import { HuespedEstado } from '../models/huespedEstado';
import { HuespedNacionalidad } from '../models/huespedNacionalidad';

// En el backend del Grupo 05 las tablas usan /url/ (no /api/)
// AppSettings.API_ENDPOINT = 'http://localhost:8091/api'  ->  'http://localhost:8091/url/huesped'
const baseUrl = AppSettings.API_ENDPOINT.replace(/\/api$/, '') + '/url/huesped';

@Injectable({
  providedIn: 'root',
})
export class HuespedService {

     constructor(private http: HttpClient) { }

     // ===== REGISTRAR =====
     registraHuesped(obj: Huesped): Observable<Huesped> {
          return this.http.post<Huesped>(baseUrl, obj);
     }

     // ===== CONSULTA POR 2 CAMPOS (nacionalidad + tipo de huésped) =====
     consultaHuesped(vnacionalidad: string, vtipo: number): Observable<Huesped[]> {
          const params = new HttpParams()
          .set('nacionalidad', vnacionalidad)
          .set('tipo', vtipo);
          return this.http.get<Huesped[]>(baseUrl + '/consulta', { params });
     }

     // ===== MÉTODOS PARA LOS GRÁFICOS =====
     cantidadPorTipo(): Observable<HuespedTipo[]> {
          return this.http.get<HuespedTipo[]>(baseUrl + '/grafico/tipo');
     }

     cantidadPorEstado(): Observable<HuespedEstado[]> {
          return this.http.get<HuespedEstado[]>(baseUrl + '/grafico/estado');
     }

     cantidadPorNacionalidad(): Observable<HuespedNacionalidad[]> {
          return this.http.get<HuespedNacionalidad[]>(baseUrl + '/grafico/nacionalidad');
     }
}
