import {
  ConfiguracionGlobal
} from "../singleton/ConfiguracionGlobal";

import {
  PlantillaReporte
} from "../prototype/PlantillaReporte";

import {
  crearArbolReporte,
  aplicarSeccionesPlantilla,
  obtenerNombresSeleccionados
} from "../composite/ReporteComposite";

import {
  ReporteBase,
  decorarReporte,
  type ResultadoReporte
} from "../decorator/ReporteDecorator";

import {
  ReporteBuilder,
  DirectorReporteCorporativo,
  type ReporteConstruido
} from "../builder/ReporteBuilder";

import {
  ContextoCalculoReporte,
  EstrategiaReporteFactory,
  type ResultadoEstrategiaReporte
} from "../strategy/EstrategiaReporte";

export interface SolicitudReporteFacade {
  plantilla: PlantillaReporte;
  secciones: string[];
  ventas: string[][];
  incluirMarcaAgua: boolean;
  incluirFirmaDigital: boolean;
  incluirConfidencialidad: boolean;
}

export interface ResultadoReporteFacade {
  idOperacion: string;
  plantillaClonada: PlantillaReporte;
  reporteConstruido: ReporteConstruido;
  reporteDecorado: ResultadoReporte;
  pasosEjecutados: string[];
  estrategiaAplicada:
    ResultadoEstrategiaReporte;
  generadoCorrectamente: boolean;
  fechaGeneracion: string;
}

export class ReporteFacade {
  private readonly configuracion:
    ConfiguracionGlobal;

  public constructor() {
    this.configuracion =
      ConfiguracionGlobal.getInstance();
  }

  public generarReporteCompleto(
    solicitud: SolicitudReporteFacade
  ): ResultadoReporteFacade {
    const pasosEjecutados: string[] = [];

    const idOperacion =
      `FACADE-${Date.now()}`;

    const configuracion =
      this.configuracion
        .obtenerConfiguracion();

    pasosEjecutados.push(
      "Singleton: configuración obtenida"
    );

    const plantillaClonada =
      solicitud.plantilla.clone();

    pasosEjecutados.push(
      "Prototype: plantilla clonada"
    );

    const arbolReporte =
      crearArbolReporte();

    aplicarSeccionesPlantilla(
      arbolReporte,
      solicitud.secciones
    );

    const seccionesSeleccionadas =
      obtenerNombresSeleccionados(
        arbolReporte
      );

    pasosEjecutados.push(
      `Composite: ${seccionesSeleccionadas.length} secciones procesadas`
    );

    const builder =
      new ReporteBuilder();

    const director =
      new DirectorReporteCorporativo(
        builder
      );

    const estrategia =
      EstrategiaReporteFactory.crear(
        plantillaClonada.nombre
      );

    const contextoEstrategia =
      new ContextoCalculoReporte(
        estrategia
      );

    const estrategiaAplicada =
      contextoEstrategia.ejecutar(
        solicitud.ventas,
        configuracion.monedaCorporativa
      );

    pasosEjecutados.push(
      `Strategy: ${estrategiaAplicada.nombreEstrategia} aplicada`
    );

    const reporteConstruido =
      director.construirReporteCompleto({
        empresa: "FinanCorp S.A.",

        titulo:
          plantillaClonada.nombre,

        periodo:
          plantillaClonada.periodo,

        moneda:
          configuracion
            .monedaCorporativa,

        secciones:
          seccionesSeleccionadas,

        ventas:
          solicitud.ventas,

        resumen: {
          totalIngresos:
            estrategiaAplicada
              .totalIngresos,

          unidadesVendidas:
            estrategiaAplicada
              .unidadesVendidas,

          variacionPorcentual:
            estrategiaAplicada
              .variacionPorcentual,

          moneda:
            configuracion
              .monedaCorporativa
        },

        decoradores: {
          marcaAgua:
            solicitud.incluirMarcaAgua
              ? configuracion.marcaAgua
              : undefined,

          firmaDigital:
            solicitud.incluirFirmaDigital
              ? configuracion.firmaDigital
              : undefined,

          clasificacion:
            solicitud
              .incluirConfidencialidad
              ? "CORPORATIVO"
              : undefined
        }
      });

    pasosEjecutados.push(
      "Builder: reporte construido"
    );

    const reporteBase =
      new ReporteBase(
        reporteConstruido
          .encabezado.titulo,

        reporteConstruido
          .encabezado.periodo,

        reporteConstruido
          .encabezado.moneda,

        reporteConstruido.secciones
      );

    const reporteDecorado =
      decorarReporte(
        reporteBase,
        {
          incluirMarcaAgua:
            solicitud.incluirMarcaAgua,

          incluirFirmaDigital:
            solicitud
              .incluirFirmaDigital,

          incluirConfidencialidad:
            solicitud
              .incluirConfidencialidad,

          textoMarcaAgua:
            configuracion.marcaAgua,

          textoFirma:
            configuracion.firmaDigital
        }
      ).render();

    pasosEjecutados.push(
      "Decorator: características aplicadas"
    );

    const generadoCorrectamente =
      Boolean(
        plantillaClonada.esClon &&
        reporteConstruido.completado &&
        reporteDecorado.contenido
      );

    pasosEjecutados.push(
      generadoCorrectamente
        ? "Facade: operación completada"
        : "Facade: operación incompleta"
    );

    return {
      idOperacion,
      plantillaClonada,
      reporteConstruido,
      reporteDecorado,
      pasosEjecutados,
      estrategiaAplicada,
      generadoCorrectamente,

      fechaGeneracion:
        new Date().toISOString()
    };
  }

  public validarSolicitud(
    solicitud: SolicitudReporteFacade
  ): string[] {
    const errores: string[] = [];

    if (!solicitud.plantilla) {
      errores.push(
        "Debe seleccionar una plantilla."
      );
    }

    if (
      solicitud.secciones.length === 0
    ) {
      errores.push(
        "Debe seleccionar al menos una sección."
      );
    }

    if (solicitud.ventas.length === 0) {
      errores.push(
        "No existen ventas para generar el reporte."
      );
    }

    return errores;
  }
}
