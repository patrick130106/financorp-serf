export type TipoEventoDatos =
  | "PRODUCTO_CREADO"
  | "PRODUCTO_EDITADO"
  | "PRODUCTO_ELIMINADO"
  | "VENTA_REGISTRADA"
  | "STOCK_ACTUALIZADO"
  | "CONFIGURACION_ACTUALIZADA";

export interface EventoDatos {
  tipo: TipoEventoDatos;
  entidadId: string;
  descripcion: string;
  fecha: string;
  datos?: Record<string, unknown>;
}

export interface ObservadorDatos {
  readonly id: string;

  actualizar(
    evento: EventoDatos
  ): void;
}

export class GestorEventosDatos {
  private static instancia:
    GestorEventosDatos | null = null;

  private readonly observadores =
    new Map<string, ObservadorDatos>();

  private constructor() {}

  public static getInstance():
    GestorEventosDatos {
    if (!GestorEventosDatos.instancia) {
      GestorEventosDatos.instancia =
        new GestorEventosDatos();
    }

    return GestorEventosDatos.instancia;
  }

  public suscribir(
    observador: ObservadorDatos
  ): () => void {
    this.observadores.set(
      observador.id,
      observador
    );

    return () => {
      this.cancelarSuscripcion(
        observador.id
      );
    };
  }

  public cancelarSuscripcion(
    idObservador: string
  ): void {
    this.observadores.delete(
      idObservador
    );
  }

  public notificar(
    evento: Omit<EventoDatos, "fecha">
  ): EventoDatos {
    const eventoCompleto: EventoDatos = {
      ...evento,
      fecha: new Date().toISOString()
    };

    this.observadores.forEach(
      (observador) => {
        observador.actualizar(
          eventoCompleto
        );
      }
    );

    return eventoCompleto;
  }

  public cantidadObservadores(): number {
    return this.observadores.size;
  }

  public limpiarObservadores(): void {
    this.observadores.clear();
  }
}

export class ObservadorCallback
  implements ObservadorDatos {
  public constructor(
    public readonly id: string,
    private readonly callback:
      (evento: EventoDatos) => void
  ) {}

  public actualizar(
    evento: EventoDatos
  ): void {
    this.callback(evento);
  }
}

export class ObservadorAuditoria
  implements ObservadorDatos {
  public readonly id =
    "observador-auditoria";

  private readonly historial:
    EventoDatos[] = [];

  public actualizar(
    evento: EventoDatos
  ): void {
    this.historial.unshift({
      ...evento,
      datos: evento.datos
        ? { ...evento.datos }
        : undefined
    });

    if (this.historial.length > 100) {
      this.historial.pop();
    }
  }

  public obtenerHistorial():
    EventoDatos[] {
    return this.historial.map(
      (evento) => ({
        ...evento,
        datos: evento.datos
          ? { ...evento.datos }
          : undefined
      })
    );
  }

  public limpiar(): void {
    this.historial.length = 0;
  }
}

export class ObservadorInventario
  implements ObservadorDatos {
  public readonly id =
    "observador-inventario";

  private ultimaActualizacion:
    EventoDatos | null = null;

  public actualizar(
    evento: EventoDatos
  ): void {
    if (
      evento.tipo ===
        "STOCK_ACTUALIZADO" ||
      evento.tipo ===
        "PRODUCTO_CREADO" ||
      evento.tipo ===
        "PRODUCTO_EDITADO" ||
      evento.tipo ===
        "PRODUCTO_ELIMINADO"
    ) {
      this.ultimaActualizacion = {
        ...evento
      };
    }
  }

  public obtenerUltimaActualizacion():
    EventoDatos | null {
    return this.ultimaActualizacion
      ? { ...this.ultimaActualizacion }
      : null;
  }
}
