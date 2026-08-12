export type TipoComponenteReporte =
  | "seccion"
  | "subseccion";

export interface DatosComponenteReporte {
  id: string;
  nombre: string;
  tipo: TipoComponenteReporte;
  seleccionado: boolean;
  cantidadHijos: number;
}

export abstract class ComponenteReporte {
  protected id: string;
  protected nombre: string;
  protected seleccionado: boolean;

  public constructor(
    id: string,
    nombre: string,
    seleccionado = false
  ) {
    this.id = id;
    this.nombre = nombre;
    this.seleccionado = seleccionado;
  }

  public obtenerId(): string {
    return this.id;
  }

  public obtenerNombre(): string {
    return this.nombre;
  }

  public estaSeleccionado(): boolean {
    return this.seleccionado;
  }

  public abstract seleccionar(
    seleccionado: boolean
  ): void;

  public abstract obtenerTipo():
    TipoComponenteReporte;

  public abstract obtenerHijos():
    ComponenteReporte[];

  public abstract obtenerCantidadSeleccionados():
    number;

  public abstract obtenerSeleccionados():
    ComponenteReporte[];

  public obtenerDatos():
    DatosComponenteReporte {
    return {
      id: this.id,
      nombre: this.nombre,
      tipo: this.obtenerTipo(),
      seleccionado: this.seleccionado,
      cantidadHijos:
        this.obtenerHijos().length
    };
  }
}

export class SubseccionReporte
  extends ComponenteReporte {
  public seleccionar(
    seleccionado: boolean
  ): void {
    this.seleccionado = seleccionado;
  }

  public obtenerTipo():
    TipoComponenteReporte {
    return "subseccion";
  }

  public obtenerHijos():
    ComponenteReporte[] {
    return [];
  }

  public obtenerCantidadSeleccionados():
    number {
    return this.seleccionado ? 1 : 0;
  }

  public obtenerSeleccionados():
    ComponenteReporte[] {
    return this.seleccionado ? [this] : [];
  }
}

export class SeccionReporte
  extends ComponenteReporte {
  private hijos: ComponenteReporte[] = [];

  public agregar(
    componente: ComponenteReporte
  ): void {
    const existe = this.hijos.some(
      (hijo) =>
        hijo.obtenerId() ===
        componente.obtenerId()
    );

    if (!existe) {
      this.hijos.push(componente);
    }
  }

  public eliminar(id: string): void {
    this.hijos = this.hijos.filter(
      (hijo) => hijo.obtenerId() !== id
    );
  }

  public buscar(
    id: string
  ): ComponenteReporte | null {
    if (this.id === id) {
      return this;
    }

    for (const hijo of this.hijos) {
      if (hijo.obtenerId() === id) {
        return hijo;
      }

      if (
        hijo instanceof SeccionReporte
      ) {
        const resultado = hijo.buscar(id);

        if (resultado) {
          return resultado;
        }
      }
    }

    return null;
  }

  public seleccionar(
    seleccionado: boolean
  ): void {
    this.seleccionado = seleccionado;

    for (const hijo of this.hijos) {
      hijo.seleccionar(seleccionado);
    }
  }

  public actualizarEstadoSegunHijos():
    void {
    if (this.hijos.length === 0) {
      this.seleccionado = false;
      return;
    }

    this.seleccionado =
      this.hijos.every((hijo) =>
        hijo.estaSeleccionado()
      );
  }

  public obtenerTipo():
    TipoComponenteReporte {
    return "seccion";
  }

  public obtenerHijos():
    ComponenteReporte[] {
    return [...this.hijos];
  }

  public obtenerCantidadSeleccionados():
    number {
    const seleccionadosHijos =
      this.hijos.reduce(
        (total, hijo) =>
          total +
          hijo.obtenerCantidadSeleccionados(),
        0
      );

    return (
      (this.seleccionado ? 1 : 0) +
      seleccionadosHijos
    );
  }

  public obtenerSeleccionados():
    ComponenteReporte[] {
    const componentes:
      ComponenteReporte[] = [];

    if (this.seleccionado) {
      componentes.push(this);
    }

    for (const hijo of this.hijos) {
      componentes.push(
        ...hijo.obtenerSeleccionados()
      );
    }

    return componentes;
  }
}

export function crearArbolReporte():
  SeccionReporte {
  const reporte = new SeccionReporte(
    "reporte-corporativo",
    "Reporte Corporativo"
  );

  const ingresos = new SeccionReporte(
    "ingresos",
    "Ingresos"
  );

  ingresos.agregar(
    new SubseccionReporte(
      "ingresos-pais",
      "Ingresos por País",
      true
    )
  );

  ingresos.agregar(
    new SubseccionReporte(
      "ingresos-categoria",
      "Ingresos por Categoría",
      true
    )
  );

  ingresos.agregar(
    new SubseccionReporte(
      "productos-vendidos",
      "Top Productos Vendidos"
    )
  );

  const gastos = new SeccionReporte(
    "gastos-importaciones",
    "Gastos e Importaciones"
  );

  gastos.agregar(
    new SubseccionReporte(
      "gastos-cny",
      "Gastos de Importación (CNY)",
      true
    )
  );

  gastos.agregar(
    new SubseccionReporte(
      "costos-logisticos",
      "Costos Logísticos"
    )
  );

  const inventario = new SeccionReporte(
    "inventario",
    "Inventario"
  );

  inventario.agregar(
    new SubseccionReporte(
      "stock-disponible",
      "Stock Disponible por SKU"
    )
  );

  inventario.agregar(
    new SubseccionReporte(
      "stock-critico",
      "Alertas de Stock Crítico"
    )
  );

  const analisis = new SeccionReporte(
    "analisis-comparativo",
    "Análisis Comparativo"
  );

  analisis.agregar(
    new SubseccionReporte(
      "comparativa-anual",
      "Comparativa Anual"
    )
  );

  analisis.agregar(
    new SubseccionReporte(
      "clientes-filial",
      "Top Clientes por Filial"
    )
  );

  reporte.agregar(ingresos);
  reporte.agregar(gastos);
  reporte.agregar(inventario);
  reporte.agregar(analisis);

  actualizarEstadoSecciones(reporte);

  return reporte;
}

export function actualizarEstadoSecciones(
  seccion: SeccionReporte
): void {
  const hijos = seccion.obtenerHijos();

  for (const hijo of hijos) {
    if (hijo instanceof SeccionReporte) {
      actualizarEstadoSecciones(hijo);
    }
  }

  seccion.actualizarEstadoSegunHijos();
}

export function obtenerSubseccionesSeleccionadas(
  raiz: SeccionReporte
): SubseccionReporte[] {
  return raiz
    .obtenerSeleccionados()
    .filter(
      (
        componente
      ): componente is SubseccionReporte =>
        componente instanceof
        SubseccionReporte
    );
}

export function obtenerNombresSeleccionados(
  raiz: SeccionReporte
): string[] {
  return obtenerSubseccionesSeleccionadas(
    raiz
  ).map((componente) =>
    componente.obtenerNombre()
  );
}

export function aplicarSeccionesPlantilla(
  raiz: SeccionReporte,
  nombres: string[]
): void {
  function recorrer(
    componente: ComponenteReporte
  ): void {
    if (
      componente instanceof
      SubseccionReporte
    ) {
      componente.seleccionar(
        nombres.includes(
          componente.obtenerNombre()
        )
      );

      return;
    }

    if (
      componente instanceof
      SeccionReporte
    ) {
      for (
        const hijo of
        componente.obtenerHijos()
      ) {
        recorrer(hijo);
      }
    }
  }

  recorrer(raiz);
  actualizarEstadoSecciones(raiz);
}