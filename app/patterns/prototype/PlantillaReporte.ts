export type TipoReporte =
  | "mensual"
  | "trimestral"
  | "anual";

export interface DatosPlantillaReporte {
  id: string;
  nombre: string;
  periodo: string;
  tipo: TipoReporte;
  moneda: string;
  descripcion: string;
  seccionesPredeterminadas: string[];
  fechaCreacion: string;
  esClon: boolean;
  idPlantillaOriginal?: string;
}

export class PlantillaReporte {
  public id: string;
  public nombre: string;
  public periodo: string;
  public tipo: TipoReporte;
  public moneda: string;
  public descripcion: string;
  public seccionesPredeterminadas: string[];
  public fechaCreacion: string;
  public esClon: boolean;
  public idPlantillaOriginal?: string;

  public constructor(
    datos: DatosPlantillaReporte
  ) {
    this.id = datos.id;
    this.nombre = datos.nombre;
    this.periodo = datos.periodo;
    this.tipo = datos.tipo;
    this.moneda = datos.moneda;
    this.descripcion = datos.descripcion;

    this.seccionesPredeterminadas = [
      ...datos.seccionesPredeterminadas
    ];

    this.fechaCreacion = datos.fechaCreacion;
    this.esClon = datos.esClon;
    this.idPlantillaOriginal =
      datos.idPlantillaOriginal;
  }

  public clone(): PlantillaReporte {
    return new PlantillaReporte({
      id: this.generarIdClon(),
      nombre: this.nombre,
      periodo: this.periodo,
      tipo: this.tipo,
      moneda: this.moneda,
      descripcion: this.descripcion,

      seccionesPredeterminadas: [
        ...this.seccionesPredeterminadas
      ],

      fechaCreacion:
        new Date().toISOString(),

      esClon: true,
      idPlantillaOriginal: this.id
    });
  }

  public cambiarPeriodo(
    nuevoPeriodo: string
  ): void {
    this.periodo = nuevoPeriodo;
  }

  public cambiarNombre(
    nuevoNombre: string
  ): void {
    this.nombre = nuevoNombre;
  }

  public agregarSeccion(
    seccion: string
  ): void {
    if (
      !this.seccionesPredeterminadas.includes(
        seccion
      )
    ) {
      this.seccionesPredeterminadas.push(
        seccion
      );
    }
  }

  public eliminarSeccion(
    seccion: string
  ): void {
    this.seccionesPredeterminadas =
      this.seccionesPredeterminadas.filter(
        (item) => item !== seccion
      );
  }

  public obtenerDatos(): DatosPlantillaReporte {
    return {
      id: this.id,
      nombre: this.nombre,
      periodo: this.periodo,
      tipo: this.tipo,
      moneda: this.moneda,
      descripcion: this.descripcion,

      seccionesPredeterminadas: [
        ...this.seccionesPredeterminadas
      ],

      fechaCreacion: this.fechaCreacion,
      esClon: this.esClon,
      idPlantillaOriginal:
        this.idPlantillaOriginal
    };
  }

  private generarIdClon(): string {
    return `CLON-${this.id}-${Date.now()}`;
  }
}

export function crearPlantillasBase():
  PlantillaReporte[] {
  return [
    new PlantillaReporte({
      id: "PLANTILLA-MENSUAL",
      nombre: "Reporte Mensual de Ingresos",
      periodo: "Mayo 2025",
      tipo: "mensual",
      moneda: "EUR",

      descripcion:
        "Reporte corporativo mensual de ventas e ingresos.",

      seccionesPredeterminadas: [
        "Ingresos por País",
        "Ingresos por Categoría",
        "Top Productos Vendidos"
      ],

      fechaCreacion:
        "2025-01-01T00:00:00.000Z",

      esClon: false
    }),

    new PlantillaReporte({
      id: "PLANTILLA-TRIMESTRAL",
      nombre: "Reporte Trimestral (Q2 2025)",
      periodo: "Abr–Jun 2025",
      tipo: "trimestral",
      moneda: "EUR",

      descripcion:
        "Reporte consolidado de resultados trimestrales.",

      seccionesPredeterminadas: [
        "Ingresos por País",
        "Ingresos por Categoría",
        "Gastos de Importación (CNY)",
        "Costos Logísticos"
      ],

      fechaCreacion:
        "2025-01-01T00:00:00.000Z",

      esClon: false
    }),

    new PlantillaReporte({
      id: "PLANTILLA-ANUAL",
      nombre: "Reporte Anual Consolidado",
      periodo: "FY 2025",
      tipo: "anual",
      moneda: "EUR",

      descripcion:
        "Reporte financiero corporativo anual de todas las filiales.",

      seccionesPredeterminadas: [
        "Ingresos por País",
        "Ingresos por Categoría",
        "Gastos de Importación (CNY)",
        "Stock Disponible por SKU",
        "Comparativa Anual"
      ],

      fechaCreacion:
        "2025-01-01T00:00:00.000Z",

      esClon: false
    })
  ];
}