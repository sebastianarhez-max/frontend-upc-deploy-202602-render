import { CommonModule } from '@angular/common';
import { Component, inject, signal, ViewChild, OnInit, AfterViewInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import Swal from 'sweetalert2';
import { finalize } from 'rxjs';

import { HuespedService } from '../../services/huesped-service';
import { UtilService } from '../../services/util-service';
import { Huesped, TipoHuesped } from '../../models/huesped';
import { MenuComponent } from '../../menu/menu.component';

/** Los 2 campos de la consulta */
interface HuespedConsultaControls {
  nacionalidad: FormControl<string>;
  tipo: FormControl<number | null>;
}

@Component({
  selector: 'app-consulta-huesped',
  imports: [CommonModule, MatTableModule, MatIconModule, ReactiveFormsModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatToolbarModule,
    MatButtonModule, MatPaginatorModule, MatSortModule, MatProgressBarModule, MenuComponent],
  templateUrl: './consulta-huesped.html',
  styleUrl: './consulta-huesped.css',
})
export class ConsultaHuesped implements OnInit, AfterViewInit {

  private huespedService = inject(HuespedService);
  private utilService = inject(UtilService);

  forms2!: FormGroup<HuespedConsultaControls>;
  cargando = signal(false);

  lstTipos = signal<TipoHuesped[]>([]);

  dataSource = new MatTableDataSource<Huesped>([]);
  displayedColumns = ['idHuesped', 'usuario', 'tipoHuesped', 'nacionalidad', 'telefono', 'estado'];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit() {
    this.forms2 = new FormGroup<HuespedConsultaControls>({
      nacionalidad: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(50)] }),
      tipo: new FormControl<number | null>(-1),
    });

    this.utilService.listaTipoHuesped().subscribe({ next: (r) => this.lstTipos.set(r) });

    this.dataSource.sortingDataAccessor = (h: any, columna: string) => {
      switch (columna) {
        case 'usuario':      return this.nombreUsuario(h).toLowerCase();
        case 'tipoHuesped':  return h.tipoHuesped?.descripcion?.toLowerCase() ?? '';
        case 'nacionalidad':
        case 'telefono':     return (h[columna] ?? '').toString().toLowerCase();
        default:             return h[columna];
      }
    };

    // Búsqueda rápida: también busca en usuario y tipo (campos anidados)
    this.dataSource.filterPredicate = (h: any, filtro: string) =>
      [h.idHuesped, this.nombreUsuario(h), h.tipoHuesped?.descripcion, h.nacionalidad, h.telefono]
        .join(' ').toLowerCase().includes(filtro);

    this.buscar();   // carga inicial con todos
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  nombreUsuario(h: any): string {
    const u = h?.usuario;
    if (!u) return '';
    return u.nombreCompleto ?? `${u.nombres ?? ''} ${u.apellidos ?? ''}`.trim();
  }

  filtrar() {
    if (this.forms2.invalid) {
      this.forms2.markAllAsTouched();
      return;
    }
    this.buscar();
  }

  limpiar() {
    this.forms2.reset({ nacionalidad: '', tipo: -1 });
    this.dataSource.filter = '';
    this.buscar();
  }

  aplicarFiltroRapido(event: Event) {
    this.dataSource.filter = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.paginator?.firstPage();
  }

  private buscar() {
    const raw = this.forms2.getRawValue();
    this.cargando.set(true);
    this.huespedService
      .consultaHuesped(raw.nacionalidad.trim(), raw.tipo as number)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (response) => {
          this.dataSource.data = response;
          this.paginator?.firstPage();
        },
        error: () => Swal.fire('Error', 'No se pudo consultar los huéspedes.', 'error'),
      });
  }
}
