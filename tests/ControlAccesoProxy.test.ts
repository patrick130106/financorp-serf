import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from "vitest";

import {
  AuthService
} from "../app/services/AuthService";

import {
  ControlAccesoProxy
} from "../app/patterns/proxy/ControlAccesoProxy";

class SessionStoragePrueba implements Storage {
  private datos = new Map<string, string>();

  public get length(): number {
    return this.datos.size;
  }

  public clear(): void {
    this.datos.clear();
  }

  public getItem(clave: string): string | null {
    return this.datos.get(clave) ?? null;
  }

  public key(indice: number): string | null {
    return Array.from(this.datos.keys())[indice] ?? null;
  }

  public removeItem(clave: string): void {
    this.datos.delete(clave);
  }

  public setItem(clave: string, valor: string): void {
    this.datos.set(clave, valor);
  }
}

Object.defineProperty(globalThis, "window", {
  value: globalThis,
  configurable: true
});

Object.defineProperty(globalThis, "sessionStorage", {
  value: new SessionStoragePrueba(),
  configurable: true
});

describe("ControlAccesoProxy", () => {
  const autenticacion = AuthService.getInstance();
  const proxy = ControlAccesoProxy.getInstance();

  beforeEach(() => {
    sessionStorage.clear();
    autenticacion.cerrarSesion();
  });

  it("mantiene una única instancia", () => {
    expect(ControlAccesoProxy.getInstance()).toBe(proxy);
  });

  it("rechaza operaciones si no existe una sesión", () => {
    expect(proxy.puedeRealizar("CONSULTAR_DASHBOARD")).toBe(false);
    expect(() => proxy.autorizar("CONSULTAR_DASHBOARD"))
      .toThrow("Debe iniciar sesión");
  });

  it("permite al Administrador modificar la configuración", () => {
    autenticacion.iniciarSesion({
      correo: "patrick@financorp.com",
      clave: "Admin123*"
    });

    expect(proxy.puedeRealizar("MODIFICAR_CONFIGURACION")).toBe(true);
    expect(proxy.autorizar("MODIFICAR_CONFIGURACION").rol)
      .toBe("Administrador");
  });

  it("permite al Analista generar reportes", () => {
    autenticacion.iniciarSesion({
      correo: "neyler@financorp.com",
      clave: "Analista123*"
    });

    expect(proxy.puedeRealizar("GENERAR_REPORTE")).toBe(true);
    expect(proxy.puedeRealizar("MODIFICAR_CONFIGURACION")).toBe(false);
  });

  it("permite registrar al Operador pero bloquea reportes", () => {
    autenticacion.iniciarSesion({
      correo: "hector@financorp.com",
      clave: "Operador123*"
    });

    expect(proxy.puedeRealizar("REGISTRAR_PRODUCTO")).toBe(true);
    expect(proxy.puedeRealizar("REGISTRAR_VENTA")).toBe(true);
    expect(proxy.puedeRealizar("GENERAR_REPORTE")).toBe(false);
  });

  it("limita al usuario Consulta a operaciones de lectura", () => {
    autenticacion.iniciarSesion({
      correo: "juan@financorp.com",
      clave: "Consulta123*"
    });

    expect(proxy.puedeRealizar("CONSULTAR_PRODUCTOS")).toBe(true);
    expect(proxy.puedeRealizar("CONSULTAR_REPORTES")).toBe(true);
    expect(() => proxy.autorizar("REGISTRAR_VENTA"))
      .toThrow("Acceso denegado");
  });

  it("ejecuta la operación real solamente cuando está autorizada", () => {
    autenticacion.iniciarSesion({
      correo: "patrick@financorp.com",
      clave: "Admin123*"
    });

    const operacion = vi.fn(() => "configuración guardada");
    const resultado = proxy.ejecutar(
      "MODIFICAR_CONFIGURACION",
      operacion
    );

    expect(resultado).toBe("configuración guardada");
    expect(operacion).toHaveBeenCalledTimes(1);
  });

  it("no ejecuta la operación real cuando el acceso es denegado", () => {
    autenticacion.iniciarSesion({
      correo: "juan@financorp.com",
      clave: "Consulta123*"
    });

    const operacion = vi.fn();

    expect(() => proxy.ejecutar("ELIMINAR_PRODUCTO", operacion))
      .toThrow("Acceso denegado");
    expect(operacion).not.toHaveBeenCalled();
  });

  it("devuelve copias independientes de los roles permitidos", () => {
    const roles = proxy.obtenerRolesPermitidos("GENERAR_REPORTE");
    roles.push("Consulta");

    expect(proxy.obtenerRolesPermitidos("GENERAR_REPORTE"))
      .toEqual(["Administrador", "Analista"]);
  });
});
