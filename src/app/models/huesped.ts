export interface UsuarioHuesped {
    idUsuario: number;
    nombres?: string;
    apellidos?: string;
    nombreCompleto?: string;
    dni?: string;
    correo?: string;
}

export interface TipoHuesped {
    idDataCatalogo: number;
    descripcion?: string;
}

export interface Huesped {
    idHuesped?: number;
    usuario: UsuarioHuesped;
    tipoHuesped: TipoHuesped;
    nacionalidad: string;
    telefono: string;
    estado: string;
}
