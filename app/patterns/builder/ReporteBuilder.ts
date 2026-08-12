export interface EncabezadoReporte {
  empresa: string;
  titulo: string;
  periodo: string;
  moneda: string;
  fechaGeneracion: string;
}

export interface FilaTablaReporte {
  columnas: string[];
}

export interface TablaReporte {
  titulo: string;
  encabezados: string[];
  filas: FilaTablaReporte[];
}

export interface ResumenFinanciero {
  totalIngresos: number;
  unidadesVendidas: number;
  variacionPorcentual: number;
  moneda: string;
}

export interface DecoradoresReporte {
  marcaAgua?: string;
  firmaDigital?: string;
  clasificacion?: string;
}

export interface ReporteConstruido {
  id: string;
  encabezado: EncabezadoReporte;
  secciones: string[];
  tablas: TablaReporte[];
  resumen: ResumenFinanciero;
  decoradores: DecoradoresReporte;
  pasosConstruccion: string[];
  completado: boolean;
}

export class ReporteFinanciero {
  public id = "";
  public encabezado?: EncabezadoReporte;
  public secciones: string[] = [];
  public tablas: TablaReporte[] = [];
  public resumen?: ResumenFinanciero;
  public decoradores: DecoradoresReporte = {};
  public pasosConstruccion: string[] = [];

  public estaCompleto(): boolean {
    return Boolean(
      this.id &&
      this.encabezado &&
      this.resumen &&
      this.secciones.length > 0
    );
  }

  public obtenerResultado():
    ReporteConstruido {
    if (!this.encabezado) {
      throw new Error(
        "El reporte no tiene encabezado."
      );
    }

    if (!this.resumen) {
      throw new Error(
        "El reporte no tiene resumen financiero."
      );
    }

    return {
      id: this.id,
      encabezado: {
        ...this.encabezado
      },
      secciones: [...this.secciones],
      tablas: this.tablas.map((tabla) => ({
        titulo: tabla.titulo,
        encabezados: [
          ...tabla.encabezados
        ],
        filas: tabla.filas.map((fila) => ({
          columnas: [...fila.columnas]
        }))
      })),
      resumen: {
        ...this.resumen
      },
      decoradores: {
        ...this.decoradores
      },
      pasosConstruccion: [
        ...this.pasosConstruccion
      ],
      completado: this.estaCompleto()
    };
  }
}

export class ReporteBuilder {
  private reporte:
    ReporteFinanciero;

  public constructor() {
    this.reporte =
      new ReporteFinanciero();

    this.reiniciar();
  }

  public reiniciar(): ReporteBuilder {
    this.reporte =
      new ReporteFinanciero();

    this.reporte.id =
      `REP-${Date.now()}`;

    this.reporte.pasosConstruccion.push(
      "ReporteBuilder.reiniciar()"
    );

    return this;
  }

  public agregarEncabezado(
    encabezado: Omit<
      EncabezadoReporte,
      "fechaGeneracion"
    >
  ): ReporteBuilder {
    this.reporte.encabezado = {
      ...encabezado,

      fechaGeneracion:
        new Date().toISOString()
    };

    this.reporte.pasosConstruccion.push(
      "agregarEncabezado()"
    );

    return this;
  }

  public agregarSecciones(
    secciones: string[]
  ): ReporteBuilder {
    this.reporte.secciones = [
      ...secciones
    ];

    this.reporte.pasosConstruccion.push(
      `agregarSecciones(${secciones.length})`
    );

    return this;
  }

  public agregarTabla(
    tabla: TablaReporte
  ): ReporteBuilder {
    this.reporte.tablas.push({
      titulo: tabla.titulo,

      encabezados: [
        ...tabla.encabezados
      ],

      filas: tabla.filas.map(
        (fila) => ({
          columnas: [...fila.columnas]
        })
      )
    });

    this.reporte.pasosConstruccion.push(
      `agregarTabla(${tabla.titulo})`
    );

    return this;
  }

  public agregarTablaVentas(
    ventas: string[][]
  ): ReporteBuilder {
    const filas = ventas.map(
      (venta) => ({
        columnas: [
          venta[0],
          venta[1],
          venta[2],
          venta[3],
          venta[4],
          venta[6],
          venta[9]
        ]
      })
    );

    return this.agregarTabla({
      titulo: "Ventas consolidadas",

      encabezados: [
        "Factura",
        "Fecha",
        "Filial",
        "Producto",
        "Cantidad",
        "Monto EUR",
        "Estado"
      ],

      filas
    });
  }

  public agregarResumen(
    resumen: ResumenFinanciero
  ): ReporteBuilder {
    this.reporte.resumen = {
      ...resumen
    };

    this.reporte.pasosConstruccion.push(
      "agregarResumenFinanciero()"
    );

    return this;
  }

  public agregarDecoradores(
    decoradores: DecoradoresReporte
  ): ReporteBuilder {
    this.reporte.decoradores = {
      ...decoradores
    };

    this.reporte.pasosConstruccion.push(
      "agregarDecoradores()"
    );

    return this;
  }

  public construir():
    ReporteConstruido {
    if (
      !this.reporte.estaCompleto()
    ) {
      throw new Error(
        "No se puede construir el reporte: faltan componentes obligatorios."
      );
    }

    this.reporte.pasosConstruccion.push(
      "build()"
    );

    const resultado =
      this.reporte.obtenerResultado();

    this.reiniciar();

    return resultado;
  }
}

export class DirectorReporteCorporativo {
  private readonly builder:
    ReporteBuilder;

  public constructor(
    builder: ReporteBuilder
  ) {
    this.builder = builder;
  }

  public construirReporteCompleto(
    datos: {
      empresa: string;
      titulo: string;
      periodo: string;
      moneda: string;
      secciones: string[];
      ventas: string[][];
      resumen: ResumenFinanciero;
      decoradores: DecoradoresReporte;
    }
  ): ReporteConstruido {
    return this.builder
      .reiniciar()

      .agregarEncabezado({
        empresa: datos.empresa,
        titulo: datos.titulo,
        periodo: datos.periodo,
        moneda: datos.moneda
      })

      .agregarSecciones(
        datos.secciones
      )

      .agregarTablaVentas(
        datos.ventas
      )

      .agregarResumen(
        datos.resumen
      )

      .agregarDecoradores(
        datos.decoradores
      )

      .construir();
  }
}