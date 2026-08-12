export interface ResultadoEstrategiaReporte {
  tipo: "Mensual" | "Trimestral" | "Anual";
  nombreEstrategia: string;
  totalIngresos: number;
  unidadesVendidas: number;
  periodosConsiderados: number;
  promedioPorPeriodo: number;
  variacionPorcentual: number;
  moneda: string;
}

export interface EstrategiaCalculoReporte {
  calcular(
    ventas: string[][],
    moneda: string
  ): ResultadoEstrategiaReporte;
}

interface TotalesVentas {
  totalIngresos: number;
  unidadesVendidas: number;
}

abstract class EstrategiaBase
  implements EstrategiaCalculoReporte {
  protected calcularVentasCompletadas(
    ventas: string[][]
  ): TotalesVentas {
    return ventas
      .filter(
        (venta) =>
          String(venta[9] ?? "")
            .trim()
            .toLowerCase() ===
          "completado"
      )
      .reduce<TotalesVentas>(
        (totales, venta) => {
          const monto = Number(
            String(venta[6] ?? "0")
              .replace(/[^\d,.-]/g, "")
              .replace(/,/g, "")
          );

          const cantidad = Number(
            venta[4] ?? 0
          );

          return {
            totalIngresos:
              totales.totalIngresos +
              (Number.isFinite(monto)
                ? monto
                : 0),
            unidadesVendidas:
              totales.unidadesVendidas +
              (Number.isFinite(cantidad)
                ? cantidad
                : 0)
          };
        },
        {
          totalIngresos: 0,
          unidadesVendidas: 0
        }
      );
  }

  public abstract calcular(
    ventas: string[][],
    moneda: string
  ): ResultadoEstrategiaReporte;
}

export class EstrategiaReporteMensual
  extends EstrategiaBase {
  public calcular(
    ventas: string[][],
    moneda: string
  ): ResultadoEstrategiaReporte {
    const totales =
      this.calcularVentasCompletadas(
        ventas
      );

    return {
      tipo: "Mensual",
      nombreEstrategia:
        "EstrategiaReporteMensual",
      ...totales,
      periodosConsiderados: 1,
      promedioPorPeriodo:
        totales.totalIngresos,
      variacionPorcentual: 12.4,
      moneda
    };
  }
}

export class EstrategiaReporteTrimestral
  extends EstrategiaBase {
  public calcular(
    ventas: string[][],
    moneda: string
  ): ResultadoEstrategiaReporte {
    const totales =
      this.calcularVentasCompletadas(
        ventas
      );

    return {
      tipo: "Trimestral",
      nombreEstrategia:
        "EstrategiaReporteTrimestral",
      ...totales,
      periodosConsiderados: 3,
      promedioPorPeriodo:
        Number(
          (
            totales.totalIngresos / 3
          ).toFixed(2)
        ),
      variacionPorcentual: 8.7,
      moneda
    };
  }
}

export class EstrategiaReporteAnual
  extends EstrategiaBase {
  public calcular(
    ventas: string[][],
    moneda: string
  ): ResultadoEstrategiaReporte {
    const totales =
      this.calcularVentasCompletadas(
        ventas
      );

    return {
      tipo: "Anual",
      nombreEstrategia:
        "EstrategiaReporteAnual",
      ...totales,
      periodosConsiderados: 12,
      promedioPorPeriodo:
        Number(
          (
            totales.totalIngresos / 12
          ).toFixed(2)
        ),
      variacionPorcentual: 15.3,
      moneda
    };
  }
}

export class ContextoCalculoReporte {
  public constructor(
    private estrategia:
      EstrategiaCalculoReporte
  ) {}

  public cambiarEstrategia(
    estrategia: EstrategiaCalculoReporte
  ): void {
    this.estrategia = estrategia;
  }

  public ejecutar(
    ventas: string[][],
    moneda: string
  ): ResultadoEstrategiaReporte {
    return this.estrategia.calcular(
      ventas,
      moneda
    );
  }
}

export class EstrategiaReporteFactory {
  public static crear(
    nombrePlantilla: string
  ): EstrategiaCalculoReporte {
    const nombre =
      nombrePlantilla.toLowerCase();

    if (nombre.includes("trimestral")) {
      return new EstrategiaReporteTrimestral();
    }

    if (
      nombre.includes("anual") ||
      nombre.includes("consolidado")
    ) {
      return new EstrategiaReporteAnual();
    }

    return new EstrategiaReporteMensual();
  }
}
