import {
  describe,
  expect,
  it
} from "vitest";

import {
  ContextoCalculoReporte,
  EstrategiaReporteAnual,
  EstrategiaReporteFactory,
  EstrategiaReporteMensual,
  EstrategiaReporteTrimestral
} from "../app/patterns/strategy/EstrategiaReporte";

const ventas: string[][] = [
  ["FAC-001", "2025-05-01", "Perú", "Laptop", "2", "S/ 8,000", "€ 2,000", "Cliente A", "Tarjeta", "Completado"],
  ["FAC-002", "2025-05-02", "Chile", "Router", "3", "$ 3,000", "€ 1,500", "Cliente B", "Efectivo", "Completado"],
  ["FAC-003", "2025-05-03", "España", "Móvil", "5", "€ 900", "€ 900", "Cliente C", "Tarjeta", "Pendiente"]
];

describe("Strategy de reportes", () => {
  it("calcula un reporte mensual usando solo ventas completadas", () => {
    const resultado = new EstrategiaReporteMensual()
      .calcular(ventas, "EUR");

    expect(resultado.tipo).toBe("Mensual");
    expect(resultado.totalIngresos).toBe(3500);
    expect(resultado.unidadesVendidas).toBe(5);
    expect(resultado.periodosConsiderados).toBe(1);
    expect(resultado.promedioPorPeriodo).toBe(3500);
  });

  it("calcula el promedio trimestral", () => {
    const resultado = new EstrategiaReporteTrimestral()
      .calcular(ventas, "EUR");

    expect(resultado.tipo).toBe("Trimestral");
    expect(resultado.periodosConsiderados).toBe(3);
    expect(resultado.promedioPorPeriodo).toBe(1166.67);
  });

  it("calcula el promedio anual", () => {
    const resultado = new EstrategiaReporteAnual()
      .calcular(ventas, "EUR");

    expect(resultado.tipo).toBe("Anual");
    expect(resultado.periodosConsiderados).toBe(12);
    expect(resultado.promedioPorPeriodo).toBe(291.67);
  });

  it("permite cambiar el algoritmo durante la ejecución", () => {
    const contexto = new ContextoCalculoReporte(
      new EstrategiaReporteMensual()
    );

    expect(contexto.ejecutar(ventas, "EUR").tipo).toBe("Mensual");

    contexto.cambiarEstrategia(new EstrategiaReporteAnual());

    expect(contexto.ejecutar(ventas, "EUR").tipo).toBe("Anual");
  });

  it("selecciona estrategias mediante la fábrica", () => {
    expect(
      EstrategiaReporteFactory.crear("Reporte Trimestral Q2")
    ).toBeInstanceOf(EstrategiaReporteTrimestral);

    expect(
      EstrategiaReporteFactory.crear("Reporte Anual Consolidado")
    ).toBeInstanceOf(EstrategiaReporteAnual);

    expect(
      EstrategiaReporteFactory.crear("Reporte Mensual de Ingresos")
    ).toBeInstanceOf(EstrategiaReporteMensual);
  });

  it("ignora montos inválidos sin producir NaN", () => {
    const ventaInvalida = [
      ["FAC-X", "2025-05-04", "Perú", "Laptop", "abc", "S/ 0", "sin monto", "Cliente", "Tarjeta", "Completado"]
    ];

    const resultado = new EstrategiaReporteMensual()
      .calcular(ventaInvalida, "EUR");

    expect(resultado.totalIngresos).toBe(0);
    expect(resultado.unidadesVendidas).toBe(0);
  });
});
