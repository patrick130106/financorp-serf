import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import type { ResultadoReporteFacade } from "../patterns/facade/ReporteFacade";

export class PdfService {
  static generar(resultado: ResultadoReporteFacade): void {
    const documento = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const reporte = resultado.reporteConstruido;
    const configuracion = reporte.encabezado;

    const azulOscuro: [number, number, number] = [10, 25, 41];
    const azul: [number, number, number] = [31, 117, 222];
    const celeste: [number, number, number] = [96, 165, 250];
    const gris: [number, number, number] = [90, 105, 125];
    const verde: [number, number, number] = [5, 150, 105];
    const dorado: [number, number, number] = [245, 158, 11];

    const anchoPagina = documento.internal.pageSize.getWidth();
    const altoPagina = documento.internal.pageSize.getHeight();

    // Encabezado principal
    documento.setFillColor(...azulOscuro);
    documento.rect(0, 0, anchoPagina, 38, "F");

    documento.setFillColor(...azul);
    documento.roundedRect(14, 10, 18, 18, 2, 2, "F");

    documento.setTextColor(255, 255, 255);
    documento.setFont("helvetica", "bold");
    documento.setFontSize(11);
    documento.text("FC", 23, 21.5, {
      align: "center",
    });

    documento.setFontSize(16);
    documento.text("FinanCorp S.A.", 38, 17);

    documento.setFont("helvetica", "normal");
    documento.setFontSize(8);
    documento.setTextColor(...celeste);
    documento.text(
      "Sistema Empresarial de Gestión de Reportes Financieros",
      38,
      23,
    );
    documento.text("SERF v2.1", 38, 28);

    documento.setTextColor(255, 255, 255);
    documento.setFontSize(8);
    documento.text(
      `Generado: ${this.formatearFecha(resultado.fechaGeneracion)}`,
      anchoPagina - 14,
      17,
      {
        align: "right",
      },
    );

    documento.text(
      `Operación: ${resultado.idOperacion}`,
      anchoPagina - 14,
      23,
      {
        align: "right",
      },
    );

    // Información del reporte
    let posicionY = 49;

    documento.setTextColor(...azulOscuro);
    documento.setFont("helvetica", "bold");
    documento.setFontSize(18);
    documento.text(configuracion.titulo, 14, posicionY);

    posicionY += 7;

    documento.setFont("helvetica", "normal");
    documento.setFontSize(10);
    documento.setTextColor(...gris);
    documento.text(
      `Periodo: ${configuracion.periodo}  |  Moneda: ${configuracion.moneda}`,
      14,
      posicionY,
    );

    posicionY += 6;

    documento.setFontSize(8);
    documento.text(
      `Plantilla clonada: ${resultado.plantillaClonada.id}`,
      14,
      posicionY,
    );

    // Resumen financiero
    posicionY += 11;

    const tarjetas = [
      {
        titulo: "TOTAL INGRESOS",
        valor: this.formatearMoneda(
          this.buscarResumen(
            reporte.resumen,
            "ingresos",
            "0",
          ),
          configuracion.moneda,
        ),
        color: dorado,
      },
      {
        titulo: "UNIDADES VENDIDAS",
        valor: this.buscarResumen(
          reporte.resumen,
          "unidades",
          "0",
        ),
        color: azul,
      },
      {
        titulo: "SECCIONES",
        valor: String(reporte.secciones.length),
        color: verde,
      },
    ];

    const separacion = 4;
    const anchoTarjeta =
      (anchoPagina - 28 - separacion * (tarjetas.length - 1)) /
      tarjetas.length;

    tarjetas.forEach((tarjeta, indice) => {
      const posicionX =
        14 + indice * (anchoTarjeta + separacion);

      documento.setFillColor(245, 248, 252);
      documento.setDrawColor(220, 228, 238);
      documento.roundedRect(
        posicionX,
        posicionY,
        anchoTarjeta,
        27,
        2,
        2,
        "FD",
      );

      documento.setFont("helvetica", "normal");
      documento.setFontSize(7);
      documento.setTextColor(...gris);
      documento.text(
        tarjeta.titulo,
        posicionX + 5,
        posicionY + 8,
      );

      documento.setFont("helvetica", "bold");
      documento.setFontSize(14);
      documento.setTextColor(...tarjeta.color);
      documento.text(
        tarjeta.valor,
        posicionX + 5,
        posicionY + 19,
      );
    });

    posicionY += 38;

    // Secciones seleccionadas
    documento.setFont("helvetica", "bold");
    documento.setFontSize(12);
    documento.setTextColor(...azulOscuro);
    documento.text("Secciones incluidas", 14, posicionY);

    posicionY += 6;

    const secciones =
      reporte.secciones.length > 0
        ? reporte.secciones
        : ["Sin secciones seleccionadas"];

    secciones.forEach((seccion, indice) => {
      documento.setFillColor(242, 247, 253);
      documento.setDrawColor(220, 228, 238);
      documento.roundedRect(
        14,
        posicionY,
        anchoPagina - 28,
        9,
        1,
        1,
        "FD",
      );

      documento.setFont("helvetica", "normal");
      documento.setFontSize(8);
      documento.setTextColor(...azulOscuro);
      documento.text(
        `${indice + 1}. ${seccion}`,
        18,
        posicionY + 5.8,
      );

      posicionY += 11;
    });

    // Tablas construidas mediante Builder
    reporte.tablas.forEach((tabla) => {
      if (posicionY > altoPagina - 55) {
        documento.addPage();
        posicionY = 20;
      }

      documento.setFont("helvetica", "bold");
      documento.setFontSize(11);
      documento.setTextColor(...azulOscuro);
      documento.text(tabla.titulo, 14, posicionY);

      posicionY += 4;

      autoTable(documento, {
        startY: posicionY,
        head: [tabla.encabezados],
        body: tabla.filas.map((fila) => fila.columnas),
        theme: "grid",
        margin: {
          left: 14,
          right: 14,
        },
        styles: {
          font: "helvetica",
          fontSize: 7,
          cellPadding: 2.4,
          lineColor: [220, 228, 238],
          lineWidth: 0.2,
          textColor: azulOscuro,
          overflow: "linebreak",
        },
        headStyles: {
          fillColor: azulOscuro,
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
        alternateRowStyles: {
          fillColor: [246, 249, 253],
        },
      });

      posicionY =
        (
          documento as jsPDF & {
            lastAutoTable?: {
              finalY: number;
            };
          }
        ).lastAutoTable?.finalY ?? posicionY + 20;

      posicionY += 10;
    });

    // Mensaje cuando no existen tablas
    if (reporte.tablas.length === 0) {
      documento.setFont("helvetica", "italic");
      documento.setFontSize(9);
      documento.setTextColor(...gris);
      documento.text(
        "El reporte no contiene tablas para mostrar.",
        14,
        posicionY,
      );
    }

    // Marca de agua, pie de página, confidencialidad y firma
    const cantidadPaginas = documento.getNumberOfPages();

    for (
      let pagina = 1;
      pagina <= cantidadPaginas;
      pagina += 1
    ) {
      documento.setPage(pagina);

      this.dibujarMarcaDeAgua(
        documento,
        reporte.decoradores,
      );

      documento.setDrawColor(220, 228, 238);
      documento.line(
        14,
        altoPagina - 17,
        anchoPagina - 14,
        altoPagina - 17,
      );

      documento.setFont("helvetica", "normal");
      documento.setFontSize(7);
      documento.setTextColor(...gris);
      documento.text(
        "FinanCorp S.A. · Reporte corporativo generado por SERF",
        14,
        altoPagina - 11,
      );

      documento.text(
        `Página ${pagina} de ${cantidadPaginas}`,
        anchoPagina - 14,
        altoPagina - 11,
        {
          align: "right",
        },
      );

      if (
        this.tieneDecorador(
          reporte.decoradores,
          "firma",
        )
      ) {
        documento.setFont("helvetica", "bold");
        documento.setTextColor(...azul);
        documento.text(
          "Firmado digitalmente · CFO Patrick",
          anchoPagina - 14,
          altoPagina - 6,
          {
            align: "right",
          },
        );
      }

      if (
        this.tieneDecorador(
          reporte.decoradores,
          "clasificacion",
        )
      ) {
        documento.setFont("helvetica", "bold");
        documento.setTextColor(...dorado);
        documento.text(
          "CONFIDENCIAL",
          14,
          altoPagina - 6,
        );
      }
    }

    // Nombre final del archivo
    const nombreSeguro = configuracion.titulo
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .toLowerCase();

    documento.save(
      `${nombreSeguro || "reporte-financiero"}.pdf`,
    );
  }

  private static dibujarMarcaDeAgua(
    documento: jsPDF,
    decoradores: object,
  ): void {
    if (!this.tieneDecorador(decoradores, "agua")) {
      return;
    }

    const anchoPagina =
      documento.internal.pageSize.getWidth();
    const altoPagina =
      documento.internal.pageSize.getHeight();

    documento.saveGraphicsState();
    documento.setTextColor(225, 232, 241);
    documento.setFont("helvetica", "bold");
    documento.setFontSize(20);

    documento.text(
      this.obtenerTextoDecorador(
        decoradores,
        "agua",
        "FINANCORP S.A. - CONFIDENCIAL",
      ),
      anchoPagina / 2,
      altoPagina / 2,
      {
        align: "center",
        angle: 35,
      },
    );

    documento.restoreGraphicsState();
  }

  private static tieneDecorador(
    decoradores: object,
    texto: string,
  ): boolean {
    const datos =
      decoradores as Record<string, unknown>;
    const palabraBuscada = texto.toLowerCase();

    return Object.entries(datos).some(
      ([clave, valor]) => {
        const claveCoincide = clave
          .toLowerCase()
          .includes(palabraBuscada);

        if (!claveCoincide) {
          return false;
        }

        if (typeof valor === "boolean") {
          return valor;
        }

        if (typeof valor === "string") {
          return valor.trim().length > 0;
        }

        return Boolean(valor);
      },
    );
  }

  private static obtenerTextoDecorador(
    decoradores: object,
    texto: string,
    valorPredeterminado: string,
  ): string {
    const datos =
      decoradores as Record<string, unknown>;
    const palabraBuscada = texto.toLowerCase();

    const entrada = Object.entries(datos).find(
      ([clave, valor]) =>
        clave
          .toLowerCase()
          .includes(palabraBuscada) &&
        typeof valor === "string" &&
        valor.trim().length > 0,
    );

    return entrada
      ? String(entrada[1])
      : valorPredeterminado;
  }

  private static buscarResumen(
    resumen: object,
    palabra: string,
    valorPredeterminado: string,
  ): string {
    const datos = resumen as Record<string, unknown>;
    const palabraBuscada = palabra.toLowerCase();

    const entrada = Object.entries(datos).find(
      ([clave]) =>
        clave
          .toLowerCase()
          .includes(palabraBuscada),
    );

    if (!entrada) {
      return valorPredeterminado;
    }

    const valor = entrada[1];

    if (valor === null || valor === undefined) {
      return valorPredeterminado;
    }

    return String(valor);
  }

  private static formatearFecha(
    fecha: string,
  ): string {
    const fechaValida = new Date(fecha);

    if (Number.isNaN(fechaValida.getTime())) {
      return fecha;
    }

    return new Intl.DateTimeFormat("es-PE", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(fechaValida);
  }

  private static formatearMoneda(
    valor: string,
    moneda: string,
  ): string {
    const numero = Number(
      valor
        .replace(/[^\d,.-]/g, "")
        .replace(/,/g, ""),
    );

    const cantidad =
      Number.isFinite(numero) ? numero : 0;

    const cantidadFormateada =
      new Intl.NumberFormat("es-PE", {
        style: "decimal",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(cantidad);

    const simbolo =
      moneda === "EUR" ? "€" : moneda;

    return `${simbolo} ${cantidadFormateada}`;
  }
}
