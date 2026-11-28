import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import Swal from 'sweetalert2';

import { HuespedService } from '../../services/huesped-service';
import { UtilService } from '../../services/util-service';
import { Huesped, TipoHuesped, UsuarioHuesped } from '../../models/huesped';
import { MenuComponent } from '../../menu/menu.component';

/** Tipado de cada control del formulario */
interface HuespedFormControls {
  usuario: FormControl<number | null>;
  tipoHuesped: FormControl<number | null>;
  nacionalidad: FormControl<string>;
  telefono: FormControl<string>;
  estado: FormControl<string>;
}

/** Valores iniciales reutilizables para reset */
const HUESPED_FORM_INITIAL = {
  usuario: null,
  tipoHuesped: null,
  nacionalidad: '',
  telefono: '',
  estado: '1',
};

@Component({
  selector: 'app-registro-huesped',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatToolbarModule,
    MatProgressSpinnerModule,
    MenuComponent
  ],
  templateUrl: './registro-huesped.html',
  styleUrl: './registro-huesped.css',
})
export class RegistroHuesped implements OnInit {
  private huespedService = inject(HuespedService);
  private utilService = inject(UtilService);

  forms!: FormGroup<HuespedFormControls>;

  /** Combos (se cargan desde /api/util al abrir el formulario) */
  lstUsuarios = signal<UsuarioHuesped[]>([]);
  lstTipos = signal<TipoHuesped[]>([]);

  /** Signal para el estado de envío */
  isSubmitting = signal(false);

  ngOnInit(): void {
    this.initForm();
    this.utilService.listaUsuarios().subscribe({ next: (r) => this.lstUsuarios.set(r) });
    this.utilService.listaTipoHuesped().subscribe({ next: (r) => this.lstTipos.set(r) });
  }

  private initForm(): void {
    this.forms = new FormGroup<HuespedFormControls>({
      usuario: new FormControl<number | null>(null, {
        validators: [Validators.required],
      }),
      tipoHuesped: new FormControl<number | null>(null, {
        validators: [Validators.required],
      }),
      nacionalidad: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(50),
          Validators.pattern(/^[A-Za-zÁÉÍÓÚáéíóúÑñ ]+$/),
        ],
        updateOn: 'blur',
      }),
      telefono: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern(/^9\d{8}$/)],
        updateOn: 'blur',
      }),
      estado: new FormControl('1', {
        nonNullable: true,
        validators: [Validators.required],
      }),
    });
  }

  /** Texto a mostrar en el combo de usuarios */
  nombreUsuario(u: UsuarioHuesped): string {
    return u.nombreCompleto ?? `${u.nombres ?? ''} ${u.apellidos ?? ''}`.trim();
  }

  /** Helper unificado para mensajes de error */
  getError(controlName: keyof HuespedFormControls): string {
    const ctrl = this.forms.get(controlName);
    if (!ctrl || !ctrl.errors || !ctrl.touched) return '';

    if (ctrl.hasError('required')) return 'Este campo es obligatorio';
    if (ctrl.hasError('minlength'))
      return `Mínimo ${ctrl.errors['minlength'].requiredLength} caracteres`;
    if (ctrl.hasError('maxlength'))
      return `Máximo ${ctrl.errors['maxlength'].requiredLength} caracteres`;
    if (ctrl.hasError('pattern')) {
      if (controlName === 'telefono') return 'El teléfono debe tener 9 dígitos y empezar con 9';
      if (controlName === 'nacionalidad') return 'Solo se permiten letras y espacios';
    }
    return '';
  }

  /** Envío con async/await + manejo de errores + confirmación */
  async enviar(): Promise<void> {
    if (this.forms.invalid || this.isSubmitting()) {
      this.forms.markAllAsTouched();
      return;
    }

    const raw = this.forms.getRawValue();

    // Los campos foráneos se envían como objeto con solo su id
    const datos: Huesped = {
      usuario: { idUsuario: raw.usuario as number },
      tipoHuesped: { idDataCatalogo: raw.tipoHuesped as number },
      nacionalidad: raw.nacionalidad.trim(),
      telefono: raw.telefono,
      estado: raw.estado,
    };

    const usuarioSel = this.lstUsuarios().find(u => u.idUsuario === raw.usuario);
    const tipoSel = this.lstTipos().find(t => t.idDataCatalogo === raw.tipoHuesped);

    const confirm = await Swal.fire({
      title: '¿Registrar huésped?',
      html: `<b>${usuarioSel ? this.nombreUsuario(usuarioSel) : ''}</b><br/>`
          + `Tipo: ${tipoSel?.descripcion ?? ''}<br/>Nacionalidad: ${datos.nacionalidad}`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, registrar',
      cancelButtonText: 'Cancelar',
    });
    if (!confirm.isConfirmed) return;

    this.isSubmitting.set(true);
    try {
      const response = await firstValueFrom(this.huespedService.registraHuesped(datos));
      await Swal.fire({
        title: 'UPC : Mensajes',
        text: `Huésped registrado correctamente con el código ${response?.idHuesped ?? ''}`,
        icon: 'info',
      });

      this.forms.reset(HUESPED_FORM_INITIAL);
      this.forms.markAsPristine();
      this.forms.markAsUntouched();
    } catch (error: any) {
      const mensaje =
        error?.error?.mensaje ?? error?.message ?? 'Ocurrió un error al registrar el huésped';
      await Swal.fire({ title: 'Error', text: mensaje, icon: 'error' });
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
