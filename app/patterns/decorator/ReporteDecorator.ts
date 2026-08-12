export interface ResultadoReporte {
  titulo: string;
  periodo: string;
  moneda: string;
  contenido: string;
  marcaAgua?: string;
  firmaDigital?: string;
  caracteristicas: string[];
}

export interface Reporte {
  render(): ResultadoReporte;
  obtenerDescripcion(): string;
}

export class ReporteBase implements Reporte {
  private readonly titulo: string;
  private readonly periodo: string;
  private readonly moneda: string;
  private readonly secciones: string[];

  public constructor(
    titulo: string,
    periodo: string,
    moneda: string,
    secciones: string[]
  ) {
    this.titulo = titulo;
    this.periodo = periodo;
    this.moneda = moneda;
    this.secciones = [...secciones];
  }

  public render(): ResultadoReporte {
    const contenidoSecciones =
      this.secciones.length > 0
        ? this.secciones
            .map(
              (seccion, index) =>
                `${index + 1}. ${seccion}`
            )
            .join("\n")
        : "No se seleccionaron secciones.";

    return {
      titulo: this.titulo,
      periodo: this.periodo,
      moneda: this.moneda,

      contenido: [
        `REPORTE: ${this.titulo}`,
        `PERIODO: ${this.periodo}`,
        `MONEDA: ${this.moneda}`,
        "",
        "SECCIONES:",
        contenidoSecciones
      ].join("\n"),

      caracteristicas: [
        "Reporte base"
      ]
    };
  }

  public obtenerDescripcion(): string {
    return "ReporteBase";
  }
}

export abstract class ReporteDecorator
  implements Reporte {
  protected readonly reporte: Reporte;

  public constructor(reporte: Reporte) {
    this.reporte = reporte;
  }

  public abstract render():
    ResultadoReporte;

  public obtenerDescripcion(): string {
    return this.reporte.obtenerDescripcion();
  }
}

export class MarcaAguaDecorator
  extends ReporteDecorator {
  private readonly textoMarcaAgua: string;

  public constructor(
    reporte: Reporte,
    textoMarcaAgua: string
  ) {
    super(reporte);

    this.textoMarcaAgua =
      textoMarcaAgua;
  }

  public render(): ResultadoReporte {
    const resultadoBase =
      this.reporte.render();

    return {
      ...resultadoBase,

      contenido: [
        resultadoBase.contenido,
        "",
        `MARCA DE AGUA: ${this.textoMarcaAgua}`
      ].join("\n"),

      marcaAgua: this.textoMarcaAgua,

      caracteristicas: [
        ...resultadoBase.caracteristicas,
        "Marca de agua"
      ]
    };
  }

  public obtenerDescripcion(): string {
    return (
      `${this.reporte.obtenerDescripcion()}` +
      " → MarcaAguaDecorator"
    );
  }
}

export class FirmaDigitalDecorator
  extends ReporteDecorator {
  private readonly textoFirma: string;
  private readonly fechaFirma: string;

  public constructor(
    reporte: Reporte,
    textoFirma: string
  ) {
    super(reporte);

    this.textoFirma = textoFirma;

    this.fechaFirma =
      new Date().toISOString();
  }

  public render(): ResultadoReporte {
    const resultadoBase =
      this.reporte.render();

    return {
      ...resultadoBase,

      contenido: [
        resultadoBase.contenido,
        "",
        `FIRMA DIGITAL: ${this.textoFirma}`,
        `FECHA DE FIRMA: ${this.fechaFirma}`
      ].join("\n"),

      firmaDigital: this.textoFirma,

      caracteristicas: [
        ...resultadoBase.caracteristicas,
        "Firma digital"
      ]
    };
  }

  public obtenerDescripcion(): string {
    return (
      `${this.reporte.obtenerDescripcion()}` +
      " → FirmaDigitalDecorator"
    );
  }
}

export class ConfidencialDecorator
  extends ReporteDecorator {
  private readonly nivel: string;

  public constructor(
    reporte: Reporte,
    nivel = "CORPORATIVO"
  ) {
    super(reporte);

    this.nivel = nivel;
  }

  public render(): ResultadoReporte {
    const resultadoBase =
      this.reporte.render();

    return {
      ...resultadoBase,

      contenido: [
        `CLASIFICACIÓN: ${this.nivel}`,
        "",
        resultadoBase.contenido
      ].join("\n"),

      caracteristicas: [
        ...resultadoBase.caracteristicas,
        `Confidencialidad ${this.nivel}`
      ]
    };
  }

  public obtenerDescripcion(): string {
    return (
      `${this.reporte.obtenerDescripcion()}` +
      " → ConfidencialDecorator"
    );
  }
}

export function decorarReporte(
  reporteBase: Reporte,
  opciones: {
    incluirMarcaAgua: boolean;
    incluirFirmaDigital: boolean;
    incluirConfidencialidad?: boolean;
    textoMarcaAgua: string;
    textoFirma: string;
  }
): Reporte {
  let reporteDecorado: Reporte =
    reporteBase;

  if (
    opciones.incluirConfidencialidad
  ) {
    reporteDecorado =
      new ConfidencialDecorator(
        reporteDecorado
      );
  }

  if (opciones.incluirMarcaAgua) {
    reporteDecorado =
      new MarcaAguaDecorator(
        reporteDecorado,
        opciones.textoMarcaAgua
      );
  }

  if (opciones.incluirFirmaDigital) {
    reporteDecorado =
      new FirmaDigitalDecorator(
        reporteDecorado,
        opciones.textoFirma
      );
  }

  return reporteDecorado;
}