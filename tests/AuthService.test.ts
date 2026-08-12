import {
  beforeEach,
  describe,
  expect,
  it
} from "vitest";

import {
  AuthService
} from "../app/services/AuthService";

class SessionStoragePrueba
  implements Storage {
  private datos =
    new Map<string, string>();

  public get length(): number {
    return this.datos.size;
  }

  public clear(): void {
    this.datos.clear();
  }

  public getItem(
    clave: string
  ): string | null {
    return this.datos.get(clave) ?? null;
  }

  public key(
    indice: number
  ): string | null {
    return (
      Array.from(this.datos.keys())[
        indice
      ] ?? null
    );
  }

  public removeItem(clave: string): void {
    this.datos.delete(clave);
  }

  public setItem(
    clave: string,
    valor: string
  ): void {
    this.datos.set(clave, valor);
  }
}

Object.defineProperty(
  globalThis,
  "window",
  {
    value: globalThis,
    configurable: true
  }
);

Object.defineProperty(
  globalThis,
  "sessionStorage",
  {
    value: new SessionStoragePrueba(),
    configurable: true
  }
);

describe("AuthService", () => {
  const servicio =
    AuthService.getInstance();

  beforeEach(() => {
    sessionStorage.clear();
    servicio.cerrarSesion();
  });

  it(
    "mantiene una única instancia",
    () => {
      expect(
        AuthService.getInstance()
      ).toBe(servicio);
    }
  );

  it(
    "inicia sesión como Administrador",
    () => {
      const usuario =
        servicio.iniciarSesion({
          correo:
            "patrick@financorp.com",
          clave: "Admin123*"
        });

      expect(usuario.rol).toBe(
        "Administrador"
      );

      expect(usuario.nombre).toContain(
        "Patrick"
      );
    }
  );

  it(
    "normaliza el correo ingresado",
    () => {
      const usuario =
        servicio.iniciarSesion({
          correo:
            "  PATRICK@FINANCORP.COM  ",
          clave: "Admin123*"
        });

      expect(usuario.correo).toBe(
        "patrick@financorp.com"
      );
    }
  );

  it(
    "rechaza credenciales incorrectas",
    () => {
      expect(() =>
        servicio.iniciarSesion({
          correo:
            "patrick@financorp.com",
          clave: "incorrecta"
        })
      ).toThrow(
        "El correo o la contraseña son incorrectos."
      );
    }
  );

  it(
    "recupera la sesión almacenada",
    () => {
      servicio.iniciarSesion({
        correo:
          "neyler@financorp.com",
        clave: "Analista123*"
      });

      expect(
        servicio.obtenerSesion()?.rol
      ).toBe("Analista");

      expect(
        servicio.estaAutenticado()
      ).toBe(true);
    }
  );

  it(
    "cierra la sesión correctamente",
    () => {
      servicio.iniciarSesion({
        correo:
          "patrick@financorp.com",
        clave: "Admin123*"
      });

      servicio.cerrarSesion();

      expect(
        servicio.obtenerSesion()
      ).toBeNull();

      expect(
        servicio.estaAutenticado()
      ).toBe(false);
    }
  );

  it(
    "otorga acceso completo al Administrador",
    () => {
      servicio.iniciarSesion({
        correo:
          "patrick@financorp.com",
        clave: "Admin123*"
      });

      expect(
        servicio.puedeAdministrar()
      ).toBe(true);

      expect(
        servicio.puedeRegistrar()
      ).toBe(true);

      expect(
        servicio.puedeGenerarReportes()
      ).toBe(true);
    }
  );

  it(
    "permite registrar al Operador pero no generar reportes",
    () => {
      servicio.iniciarSesion({
        correo:
          "hector@financorp.com",
        clave: "Operador123*"
      });

      expect(
        servicio.puedeRegistrar()
      ).toBe(true);

      expect(
        servicio.puedeGenerarReportes()
      ).toBe(false);

      expect(
        servicio.puedeAdministrar()
      ).toBe(false);
    }
  );

  it(
    "limita al usuario Consulta a lectura",
    () => {
      servicio.iniciarSesion({
        correo:
          "juan@financorp.com",
        clave: "Consulta123*"
      });

      expect(
        servicio.puedeConsultar()
      ).toBe(true);

      expect(
        servicio.puedeRegistrar()
      ).toBe(false);

      expect(
        servicio.puedeGenerarReportes()
      ).toBe(false);

      expect(
        servicio.puedeAdministrar()
      ).toBe(false);
    }
  );
});
