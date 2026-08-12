export type NombreCategoria =
  | "Laptop"
  | "Smartphone"
  | "Accesorio"
  | "Red";

export interface DatosCompartidosCategoria {
  nombre: NombreCategoria;
  icono: string;
  descripcion: string;
  limiteStockCritico: number;
}

export interface DatosExtrinsecosProducto {
  codigo: string;
  nombre: string;
  stock: number;
}

export class CategoriaFlyweight {
  public constructor(
    private readonly compartidos:
      Readonly<DatosCompartidosCategoria>
  ) {}

  public obtenerNombre(): NombreCategoria {
    return this.compartidos.nombre;
  }

  public obtenerIcono(): string {
    return this.compartidos.icono;
  }

  public obtenerDescripcion(): string {
    return this.compartidos.descripcion;
  }

  public obtenerLimiteCritico(): number {
    return this.compartidos
      .limiteStockCritico;
  }

  public obtenerEtiqueta(): string {
    return (
      `${this.compartidos.icono} ` +
      this.compartidos.nombre
    );
  }

  public combinarConEstado(
    producto: DatosExtrinsecosProducto
  ) {
    return {
      categoria:
        this.compartidos.nombre,
      icono:
        this.compartidos.icono,
      descripcionCategoria:
        this.compartidos.descripcion,
      codigo: producto.codigo,
      producto: producto.nombre,
      stock: producto.stock,
      stockCritico:
        producto.stock <=
        this.compartidos
          .limiteStockCritico
    };
  }
}

const configuraciones: Record<
  NombreCategoria,
  DatosCompartidosCategoria
> = {
  Laptop: {
    nombre: "Laptop",
    icono: "▣",
    descripcion:
      "Computadores portátiles importados",
    limiteStockCritico: 100
  },
  Smartphone: {
    nombre: "Smartphone",
    icono: "▯",
    descripcion:
      "Dispositivos móviles inteligentes",
    limiteStockCritico: 100
  },
  Accesorio: {
    nombre: "Accesorio",
    icono: "◇",
    descripcion:
      "Accesorios y periféricos electrónicos",
    limiteStockCritico: 100
  },
  Red: {
    nombre: "Red",
    icono: "◉",
    descripcion:
      "Equipos de conectividad y redes",
    limiteStockCritico: 100
  }
};

export class CategoriaFlyweightFactory {
  private static readonly cache =
    new Map<
      NombreCategoria,
      CategoriaFlyweight
    >();

  public static obtener(
    categoria: NombreCategoria
  ): CategoriaFlyweight {
    const existente =
      this.cache.get(categoria);

    if (existente) {
      return existente;
    }

    const nuevo =
      new CategoriaFlyweight(
        Object.freeze({
          ...configuraciones[categoria]
        })
      );

    this.cache.set(categoria, nuevo);

    return nuevo;
  }

  public static precargar(): void {
    (
      Object.keys(
        configuraciones
      ) as NombreCategoria[]
    ).forEach((categoria) => {
      this.obtener(categoria);
    });
  }

  public static cantidadInstancias(): number {
    return this.cache.size;
  }

  public static obtenerEstadisticas() {
    return {
      categoriasCompartidas:
        this.cache.size,
      categoriasDisponibles:
        Object.keys(configuraciones).length,
      nombresEnCache:
        Array.from(this.cache.keys())
    };
  }
}
