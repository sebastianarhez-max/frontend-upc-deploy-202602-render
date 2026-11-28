import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Categoria } from '../models/categoria';
import { Pais } from '../models/pais';
import { Datacatalogo } from '../models/datacatalogo';
import { AppSettings } from '../app.settings';
import { TipoHuesped, UsuarioHuesped } from '../models/huesped';


@Injectable({
  providedIn: 'root',
})
export class UtilService {

  constructor(private http: HttpClient){}

  listaCategoriaProducto(): Observable<Categoria[]>{
    return this.http.get<Categoria[]>(AppSettings.API_ENDPOINT + '/util/listaCategoriaDeProducto')
  }

  listaPaises(): Observable<Pais[]>{
    return this.http.get<Pais[]>(AppSettings.API_ENDPOINT + '/util/listaPais')
  }

  listaTipoProveedor(): Observable<Datacatalogo[]>{
    return this.http.get<Datacatalogo[]>(AppSettings.API_ENDPOINT + '/util/listaTipoProveedor')
  }

  // ===== Combos de Huesped (Grupo 05) =====
  listaUsuarios(): Observable<UsuarioHuesped[]>{
    return this.http.get<UsuarioHuesped[]>(AppSettings.API_ENDPOINT + '/util/listaUsuarios')
  }

  listaTipoHuesped(): Observable<TipoHuesped[]>{
    return this.http.get<TipoHuesped[]>(AppSettings.API_ENDPOINT + '/util/listaTipoHuesped')
  }
}
