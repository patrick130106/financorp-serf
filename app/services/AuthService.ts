export type RolUsuario =
  | "Administrador"
  | "Analista"
  | "Operador"
  | "Consulta";

export interface UsuarioSesion {
  id: string;
  nombre: string;
  correo: string;
  rol: RolUsuario;
  cargo: string;
}

interface UsuarioRegistrado extends UsuarioSesion {
  clave: string;
}

export interface Credenciales {
  correo: string;
  clave: string;
}

export class AuthService {
  private static instancia:
    AuthService | null = null;

  private readonly claveSesion =
    "serf_usuario_sesion";

  private readonly usuarios:
    UsuarioRegistrado[] = [
      {
        id: "usuario-001",
        nombre: "Patrick Garcia",
        correo: "patrick@financorp.com",
        clave: "Admin123*",
        rol: "Administrador",
        cargo: "CFO Corporativo"
      },
      {
        id: "usuario-002",
        nombre: "Neyler Flores",
        correo: "neyler@financorp.com",
        clave: "Analista123*",
        rol: "Analista",
        cargo: "Analista Financiero"
      },
      {
        id: "usuario-003",
        nombre: "Hector Chira",
        correo: "hector@financorp.com",
        clave: "Operador123*",
        rol: "Operador",
        cargo: "Operador de Ventas e Inventario"
      },
      {
        id: "usuario-004",
        nombre: "Juan NUñez",
        correo: "juan@financorp.com",
        clave: "Consulta123*",
        rol: "Consulta",
        cargo: "Auditor de Consulta"
      }
    ];

  private constructor() {}

  public static getInstance():
    AuthService {
    if (!AuthService.instancia) {
      AuthService.instancia =
        new AuthService();
    }

    return AuthService.instancia;
  }

  public iniciarSesion(
    credenciales: Credenciales
  ): UsuarioSesion {
    const correo =
      credenciales.correo
        .trim()
        .toLowerCase();

    const usuario =
      this.usuarios.find(
        (item) =>
          item.correo.toLowerCase() ===
            correo &&
          item.clave === credenciales.clave
      );

    if (!usuario) {
      throw new Error(
        "El correo o la contraseña son incorrectos."
      );
    }

    const sesion: UsuarioSesion = {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol,
      cargo: usuario.cargo
    };

    if (typeof window !== "undefined") {
      sessionStorage.setItem(
        this.claveSesion,
        JSON.stringify(sesion)
      );
    }

    return { ...sesion };
  }

  public obtenerSesion():
    UsuarioSesion | null {
    if (typeof window === "undefined") {
      return null;
    }

    const contenido =
      sessionStorage.getItem(
        this.claveSesion
      );

    if (!contenido) {
      return null;
    }

    try {
      return JSON.parse(
        contenido
      ) as UsuarioSesion;
    } catch {
      sessionStorage.removeItem(
        this.claveSesion
      );

      return null;
    }
  }

  public cerrarSesion(): void {
    if (typeof window === "undefined") {
      return;
    }

    sessionStorage.removeItem(
      this.claveSesion
    );
  }

  public estaAutenticado(): boolean {
    return this.obtenerSesion() !== null;
  }

  public tieneRol(
    rolesPermitidos: RolUsuario[]
  ): boolean {
    const sesion = this.obtenerSesion();

    return Boolean(
      sesion &&
      rolesPermitidos.includes(sesion.rol)
    );
  }

  public puedeAdministrar(): boolean {
    return this.tieneRol([
      "Administrador"
    ]);
  }

  public puedeRegistrar(): boolean {
    return this.tieneRol([
      "Administrador",
      "Analista",
      "Operador"
    ]);
  }

  public puedeGenerarReportes(): boolean {
    return this.tieneRol([
      "Administrador",
      "Analista"
    ]);
  }

  public puedeConsultar(): boolean {
    return this.tieneRol([
      "Administrador",
      "Analista",
      "Operador",
      "Consulta"
    ]);
  }
}
