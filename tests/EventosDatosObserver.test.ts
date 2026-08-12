import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from "vitest";

import {
  GestorEventosDatos,
  ObservadorAuditoria,
  ObservadorCallback,
  ObservadorInventario
} from "../app/patterns/observer/EventosDatosObserver";

describe("Observer de datos", () => {
  const gestor = GestorEventosDatos.getInstance();

  beforeEach(() => {
    gestor.limpiarObservadores();
  });

  it("mantiene una única instancia del gestor", () => {
    expect(GestorEventosDatos.getInstance()).toBe(gestor);
  });

  it("notifica a todos los observadores suscritos", () => {
    const callbackUno = vi.fn();
    const callbackDos = vi.fn();

    gestor.suscribir(new ObservadorCallback("ui", callbackUno));
    gestor.suscribir(new ObservadorCallback("auditoria-ui", callbackDos));

    const evento = gestor.notificar({
      tipo: "VENTA_REGISTRADA",
      entidadId: "venta-001",
      descripcion: "Venta registrada"
    });

    expect(callbackUno).toHaveBeenCalledWith(evento);
    expect(callbackDos).toHaveBeenCalledWith(evento);
    expect(evento.fecha).toBeTruthy();
    expect(Number.isNaN(Date.parse(evento.fecha))).toBe(false);
  });

  it("evita duplicados cuando se suscribe el mismo identificador", () => {
    gestor.suscribir(new ObservadorCallback("interfaz", vi.fn()));
    gestor.suscribir(new ObservadorCallback("interfaz", vi.fn()));

    expect(gestor.cantidadObservadores()).toBe(1);
  });

  it("permite cancelar la suscripción usando la función devuelta", () => {
    const callback = vi.fn();
    const cancelar = gestor.suscribir(
      new ObservadorCallback("temporal", callback)
    );

    cancelar();
    gestor.notificar({
      tipo: "PRODUCTO_CREADO",
      entidadId: "producto-001",
      descripcion: "Producto creado"
    });

    expect(callback).not.toHaveBeenCalled();
    expect(gestor.cantidadObservadores()).toBe(0);
  });

  it("mantiene una bitácora de auditoría con copias protegidas", () => {
    const auditoria = new ObservadorAuditoria();
    gestor.suscribir(auditoria);

    gestor.notificar({
      tipo: "CONFIGURACION_ACTUALIZADA",
      entidadId: "configuracion-global",
      descripcion: "Configuración actualizada",
      datos: { moneda: "EUR" }
    });

    const historial = auditoria.obtenerHistorial();
    expect(historial).toHaveLength(1);
    expect(historial[0].datos).toEqual({ moneda: "EUR" });

    historial[0].descripcion = "modificada externamente";
    expect(auditoria.obtenerHistorial()[0].descripcion)
      .toBe("Configuración actualizada");
  });

  it("el observador de inventario ignora eventos no relacionados", () => {
    const inventario = new ObservadorInventario();
    gestor.suscribir(inventario);

    gestor.notificar({
      tipo: "VENTA_REGISTRADA",
      entidadId: "venta-001",
      descripcion: "Venta registrada"
    });

    expect(inventario.obtenerUltimaActualizacion()).toBeNull();
  });

  it("el observador de inventario conserva el último cambio de stock", () => {
    const inventario = new ObservadorInventario();
    gestor.suscribir(inventario);

    gestor.notificar({
      tipo: "STOCK_ACTUALIZADO",
      entidadId: "producto-001",
      descripcion: "Stock actualizado",
      datos: { stock: 95 }
    });

    expect(inventario.obtenerUltimaActualizacion()).toMatchObject({
      tipo: "STOCK_ACTUALIZADO",
      entidadId: "producto-001",
      datos: { stock: 95 }
    });
  });

  it("limpia todos los observadores", () => {
    gestor.suscribir(new ObservadorCallback("uno", vi.fn()));
    gestor.suscribir(new ObservadorCallback("dos", vi.fn()));

    gestor.limpiarObservadores();

    expect(gestor.cantidadObservadores()).toBe(0);
  });
});
