export interface TipoCambio {
  moneda: string;
  valorEUR: number;
}

export interface Filial {
  codigo: string;
  nombre: string;
  pais: string;
  moneda: string;
  activa: boolean;
}

export interface DatosConfiguracion {
  monedaCorporativa: string;
  formatoFecha: string;
  anioFiscal: number;
  marcaAgua: string;
  firmaDigital: string;
  tiposCambio: TipoCambio[];
  filiales: Filial[];
}

export class ConfiguracionGlobal {
  private static instancia: ConfiguracionGlobal | null = null;

  private readonly claveLocalStorage = "serf_configuracion_global";

  private configuracion: DatosConfiguracion;

  private constructor() {
    this.configuracion = this.crearConfiguracionInicial();
    this.cargar();
  }

  public static getInstance(): ConfiguracionGlobal {
    if (ConfiguracionGlobal.instancia === null) {
      ConfiguracionGlobal.instancia = new ConfiguracionGlobal();
    }

    return ConfiguracionGlobal.instancia;
  }

  public obtenerConfiguracion(): DatosConfiguracion {
    return structuredClone(this.configuracion);
  }

  public actualizarConfiguracion(
    cambios: Partial<DatosConfiguracion>
  ): DatosConfiguracion {
    this.configuracion = {
      ...this.configuracion,
      ...cambios
    };

    this.guardar();

    return this.obtenerConfiguracion();
  }

  public obtenerTipoCambio(moneda: string): number {
    if (moneda === this.configuracion.monedaCorporativa) {
      return 1;
    }

    const tipoCambio = this.configuracion.tiposCambio.find(
      (tipo) => tipo.moneda === moneda
    );

    if (!tipoCambio) {
      throw new Error(`No existe un tipo de cambio para ${moneda}`);
    }

    return tipoCambio.valorEUR;
  }

  public convertirAEUR(monto: number, moneda: string): number {
    const tipoCambio = this.obtenerTipoCambio(moneda);

    return Number((monto * tipoCambio).toFixed(2));
  }

  public actualizarTipoCambio(moneda: string, valorEUR: number): void {
    if (valorEUR <= 0) {
      throw new Error("El tipo de cambio debe ser mayor que cero");
    }

    const existe = this.configuracion.tiposCambio.some(
      (tipo) => tipo.moneda === moneda
    );

    if (existe) {
      this.configuracion.tiposCambio =
        this.configuracion.tiposCambio.map((tipo) =>
          tipo.moneda === moneda
            ? { ...tipo, valorEUR }
            : tipo
        );
    } else {
      this.configuracion.tiposCambio.push({
        moneda,
        valorEUR
      });
    }

    this.guardar();
  }

  public agregarFilial(filial: Filial): void {
    const existe = this.configuracion.filiales.some(
      (item) => item.codigo === filial.codigo
    );

    if (existe) {
      throw new Error(`La filial ${filial.codigo} ya está registrada`);
    }

    this.configuracion.filiales.push(filial);
    this.guardar();
  }

  public eliminarFilial(codigo: string): void {
    this.configuracion.filiales =
      this.configuracion.filiales.filter(
        (filial) => filial.codigo !== codigo
      );

    this.guardar();
  }

  public restablecer(): void {
    this.configuracion = this.crearConfiguracionInicial();
    this.guardar();
  }

  private guardar(): void {
    if (typeof window === "undefined") {
      return;
    }

    localStorage.setItem(
      this.claveLocalStorage,
      JSON.stringify(this.configuracion)
    );
  }

  private cargar(): void {
    if (typeof window === "undefined") {
      return;
    }

    const datosGuardados = localStorage.getItem(
      this.claveLocalStorage
    );

    if (!datosGuardados) {
      return;
    }

    try {
      this.configuracion = JSON.parse(
        datosGuardados
      ) as DatosConfiguracion;
    } catch {
      localStorage.removeItem(this.claveLocalStorage);
    }
  }

  private crearConfiguracionInicial(): DatosConfiguracion {
    return {
      monedaCorporativa: "EUR",
      formatoFecha: "DD/MM/YYYY",
      anioFiscal: 2025,
      marcaAgua: "FINANCORP S.A. — CONFIDENCIAL",
      firmaDigital: "CFO: Patrick — SERF v2.1",

      tiposCambio: [
        { moneda: "CNY", valorEUR: 0.128 },
        { moneda: "PEN", valorEUR: 0.245 },
        { moneda: "COP", valorEUR: 0.00023 },
        { moneda: "CLP", valorEUR: 0.001 },
        { moneda: "MXN", valorEUR: 0.053 }
      ],

      filiales: [
        {
          codigo: "PE",
          nombre: "FinanCorp Perú",
          pais: "Perú",
          moneda: "PEN",
          activa: true
        },
        {
          codigo: "CO",
          nombre: "FinanCorp Colombia",
          pais: "Colombia",
          moneda: "COP",
          activa: true
        },
        {
          codigo: "CL",
          nombre: "FinanCorp Chile",
          pais: "Chile",
          moneda: "CLP",
          activa: true
        },
        {
          codigo: "ES",
          nombre: "FinanCorp España",
          pais: "España",
          moneda: "EUR",
          activa: true
        },
        {
          codigo: "MX",
          nombre: "FinanCorp México",
          pais: "México",
          moneda: "MXN",
          activa: true
        }
      ]
    };
  }
}