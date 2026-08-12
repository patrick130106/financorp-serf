import {
  AuthService,
  type RolUsuario,
  type UsuarioSesion
} from "../../services/AuthService";

export type AccionProtegida =
  | "CONSULTAR_DASHBOARD"
  | "CONSULTAR_PRODUCTOS"
  | "REGISTRAR_PRODUCTO"
  | "EDITAR_PRODUCTO"
  | "ELIMINAR_PRODUCTO"
  | "CONSULTAR_VENTAS"
  | "REGISTRAR_VENTA"
  | "CONSULTAR_REPORTES"
  | "GENERAR_REPORTE"
  | "MODIFICAR_CONFIGURACION";

const permisosPorAccion: Record<
  AccionProtegida,
  RolUsuario[]
> = {
  CONSULTAR_DASHBOARD: [
    "Administrador",
    "Analista",
    "Operador",
    "Consulta"
  ],
  CONSULTAR_PRODUCTOS: [
    "Administrador",
    "Analista",
    "Operador",
    "Consulta"
  ],
  REGISTRAR_PRODUCTO: [
    "Administrador",
    "Analista",
    "Operador"
  ],
  EDITAR_PRODUCTO: [
    "Administrador",
    "Analista",
    "Operador"
  ],
  ELIMINAR_PRODUCTO: [
    "Administrador"
  ],
  CONSULTAR_VENTAS: [
    "Administrador",
    "Analista",
    "Operador",
    "Consulta"
  ],
  REGISTRAR_VENTA: [
    "Administrador",
    "Analista",
    "Operador"
  ],
  CONSULTAR_REPORTES: [
    "Administrador",
    "Analista",
    "Operador",
    "Consulta"
  ],
  GENERAR_REPORTE: [
    "Administrador",
    "Analista"
  ],
  MODIFICAR_CONFIGURACION: [
    "Administrador"
  ]
};

export class ControlAccesoProxy {
  private static instancia:
    ControlAccesoProxy | null = null;

  private readonly autenticacion:
    AuthService;

  private constructor() {
    this.autenticacion =
      AuthService.getInstance();
  }

  public static getInstance():
    ControlAccesoProxy {
    if (!ControlAccesoProxy.instancia) {
      ControlAccesoProxy.instancia =
        new ControlAccesoProxy();
    }

    return ControlAccesoProxy.instancia;
  }

  public puedeRealizar(
    accion: AccionProtegida
  ): boolean {
    const usuario =
      this.autenticacion
        .obtenerSesion();

    if (!usuario) {
      return false;
    }

    return permisosPorAccion[
      accion
    ].includes(usuario.rol);
  }

  public autorizar(
    accion: AccionProtegida
  ): UsuarioSesion {
    const usuario =
      this.autenticacion
        .obtenerSesion();

    if (!usuario) {
      throw new Error(
        "Debe iniciar sesión para realizar esta operación."
      );
    }

    if (!this.puedeRealizar(accion)) {
      throw new Error(
        `Acceso denegado. El rol ${usuario.rol} no puede ejecutar ${accion}.`
      );
    }

    return { ...usuario };
  }

  public ejecutar<T>(
    accion: AccionProtegida,
    operacionReal: () => T
  ): T {
    this.autorizar(accion);

    return operacionReal();
  }

  public obtenerRolesPermitidos(
    accion: AccionProtegida
  ): RolUsuario[] {
    return [
      ...permisosPorAccion[accion]
    ];
  }
}
