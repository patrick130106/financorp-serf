import {
  ConfiguracionGlobal
} from "../patterns/singleton/ConfiguracionGlobal";

import {
  GestorEventosDatos
} from "../patterns/observer/EventosDatosObserver";

export type CategoriaProducto =
  | "Laptop"
  | "Smartphone"
  | "Accesorio"
  | "Red";

export type EstadoVenta =
  | "Completado"
  | "Pendiente";

export type MetodoPago =
  | "Transferencia"
  | "Tarjeta"
  | "Efectivo";

export interface Producto {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string;
  categoria: CategoriaProducto;
  costoCNY: number;
  precioEUR: number;
  proveedor: string;
  fechaImportacion: string;
  stock: number;
}

export interface Venta {
  id: string;
  factura: string;
  fecha: string;
  filialCodigo: string;
  filialPais: string;
  monedaLocal: string;
  productoId: string;
  productoNombre: string;
  cantidad: number;
  montoLocal: number;
  montoEUR: number;
  cliente: string;
  metodoPago: MetodoPago;
  estado: EstadoVenta;
}

export interface NuevoProducto {
  nombre: string;
  descripcion: string;
  categoria: CategoriaProducto;
  costoCNY: number;
  precioEUR: number;
  proveedor: string;
  fechaImportacion: string;
  stock: number;
}

export interface NuevaVenta {
  productoId: string;
  filialCodigo: string;
  cantidad: number;
  montoLocal: number;
  cliente: string;
  metodoPago: MetodoPago;
  estado: EstadoVenta;
}

export class DatosService {
  private static instancia:
    DatosService | null = null;

  private readonly claveProductos =
    "serf_productos";

  private readonly claveVentas =
    "serf_ventas";

  private readonly configuracion =
    ConfiguracionGlobal.getInstance();

  private readonly eventos =
    GestorEventosDatos.getInstance();

  private constructor() {
    this.inicializarDatos();
  }

  public static getInstance():
    DatosService {
    if (!DatosService.instancia) {
      DatosService.instancia =
        new DatosService();
    }

    return DatosService.instancia;
  }

  public obtenerProductos(): Producto[] {
    return this.leerProductos().map(
      (producto) => ({
        ...producto
      })
    );
  }

  public obtenerVentas(): Venta[] {
    return this.leerVentas().map(
      (venta) => ({
        ...venta
      })
    );
  }

  public buscarProducto(
    id: string
  ): Producto | null {
    const producto =
      this.leerProductos().find(
        (item) => item.id === id
      );

    return producto
      ? { ...producto }
      : null;
  }

  public crearProducto(
    datos: NuevoProducto
  ): Producto {
    this.validarProducto(datos);

    const productos =
      this.leerProductos();

    const numero =
      productos.length + 1;

    const producto: Producto = {
      id: `producto-${Date.now()}`,

      codigo:
        `PROD-${String(numero).padStart(
          3,
          "0"
        )}`,

      nombre: datos.nombre.trim(),

      descripcion:
        datos.descripcion.trim(),

      categoria: datos.categoria,
      costoCNY: datos.costoCNY,
      precioEUR: datos.precioEUR,

      proveedor:
        datos.proveedor.trim(),

      fechaImportacion:
        datos.fechaImportacion,

      stock: datos.stock
    };

    productos.push(producto);
    this.guardarProductos(productos);

    this.eventos.notificar({
      tipo: "PRODUCTO_CREADO",
      entidadId: producto.id,
      descripcion:
        `Producto creado: ${producto.nombre}`,
      datos: {
        codigo: producto.codigo,
        categoria: producto.categoria,
        stock: producto.stock
      }
    });

    return { ...producto };
  }

  public editarProducto(
    id: string,
    cambios: Partial<NuevoProducto>
  ): Producto {
    const productos =
      this.leerProductos();

    const indice = productos.findIndex(
      (producto) => producto.id === id
    );

    if (indice === -1) {
      throw new Error(
        "El producto no existe."
      );
    }

    const actualizado: Producto = {
      ...productos[indice],
      ...cambios
    };

    this.validarProducto({
      nombre: actualizado.nombre,
      descripcion:
        actualizado.descripcion,
      categoria: actualizado.categoria,
      costoCNY: actualizado.costoCNY,
      precioEUR: actualizado.precioEUR,
      proveedor: actualizado.proveedor,
      fechaImportacion:
        actualizado.fechaImportacion,
      stock: actualizado.stock
    });

    productos[indice] = actualizado;
    this.guardarProductos(productos);

    this.eventos.notificar({
      tipo: "PRODUCTO_EDITADO",
      entidadId: actualizado.id,
      descripcion:
        `Producto editado: ${actualizado.nombre}`,
      datos: {
        codigo: actualizado.codigo,
        categoria: actualizado.categoria,
        stock: actualizado.stock
      }
    });

    return { ...actualizado };
  }

  public eliminarProducto(
    id: string
  ): void {
    const ventas =
      this.leerVentas();

    const productoVendido =
      ventas.some(
        (venta) =>
          venta.productoId === id
      );

    if (productoVendido) {
      throw new Error(
        "No se puede eliminar un producto que ya tiene ventas registradas."
      );
    }

    const productos =
      this.leerProductos();

    const nuevosProductos =
      productos.filter(
        (producto) =>
          producto.id !== id
      );

    if (
      nuevosProductos.length ===
      productos.length
    ) {
      throw new Error(
        "El producto no existe."
      );
    }

    this.guardarProductos(
      nuevosProductos
    );

    this.eventos.notificar({
      tipo: "PRODUCTO_ELIMINADO",
      entidadId: id,
      descripcion:
        "Producto eliminado del inventario"
    });
  }

  public registrarVenta(
    datos: NuevaVenta
  ): Venta {
    if (
      !Number.isInteger(datos.cantidad) ||
      datos.cantidad <= 0
    ) {
      throw new Error(
        "La cantidad debe ser un número entero mayor que cero."
      );
    }

    if (datos.montoLocal <= 0) {
      throw new Error(
        "El monto local debe ser mayor que cero."
      );
    }

    if (!datos.cliente.trim()) {
      throw new Error(
        "Debe ingresar el cliente."
      );
    }

    const productos =
      this.leerProductos();

    const indiceProducto =
      productos.findIndex(
        (producto) =>
          producto.id ===
          datos.productoId
      );

    if (indiceProducto === -1) {
      throw new Error(
        "El producto seleccionado no existe."
      );
    }

    const producto =
      productos[indiceProducto];

    if (
      datos.cantidad > producto.stock
    ) {
      throw new Error(
        `Stock insuficiente. Disponible: ${producto.stock}.`
      );
    }

    const configuracion =
      this.configuracion
        .obtenerConfiguracion();

    const filial =
      configuracion.filiales.find(
        (item) =>
          item.codigo ===
          datos.filialCodigo
      );

    if (!filial) {
      throw new Error(
        "La filial seleccionada no existe."
      );
    }

    if (!filial.activa) {
      throw new Error(
        "La filial seleccionada está inactiva."
      );
    }

    const montoEUR =
      this.configuracion.convertirAEUR(
        datos.montoLocal,
        filial.moneda
      );

    producto.stock -= datos.cantidad;

    productos[indiceProducto] =
      producto;

    this.guardarProductos(productos);

    const ventas =
      this.leerVentas();

    const venta: Venta = {
      id: `venta-${Date.now()}`,

      factura:
        this.generarFactura(
          filial.codigo,
          ventas.length + 1
        ),

      fecha:
        this.obtenerFechaLocalISO(),

      filialCodigo:
        filial.codigo,

      filialPais:
        filial.pais,

      monedaLocal:
        filial.moneda,

      productoId:
        producto.id,

      productoNombre:
        producto.nombre,

      cantidad:
        datos.cantidad,

      montoLocal:
        datos.montoLocal,

      montoEUR,

      cliente:
        datos.cliente.trim(),

      metodoPago:
        datos.metodoPago,

      estado:
        datos.estado
    };

    ventas.unshift(venta);
    this.guardarVentas(ventas);

    this.eventos.notificar({
      tipo: "VENTA_REGISTRADA",
      entidadId: venta.id,
      descripcion:
        `Venta registrada: ${venta.factura}`,
      datos: {
        factura: venta.factura,
        productoId: venta.productoId,
        cantidad: venta.cantidad,
        montoEUR: venta.montoEUR,
        estado: venta.estado
      }
    });

    this.eventos.notificar({
      tipo: "STOCK_ACTUALIZADO",
      entidadId: producto.id,
      descripcion:
        `Stock actualizado: ${producto.nombre}`,
      datos: {
        productoId: producto.id,
        stockAnterior:
          producto.stock + datos.cantidad,
        stockActual: producto.stock,
        cantidadVendida: datos.cantidad
      }
    });

    return { ...venta };
  }

  public obtenerProductosCriticos(
    limite = 100
  ): Producto[] {
    return this.leerProductos()
      .filter(
        (producto) =>
          producto.stock <= limite
      )
      .sort(
        (a, b) =>
          a.stock - b.stock
      );
  }

  public obtenerTotalIngresosEUR():
    number {
    return Number(
      this.leerVentas()
        .filter(
          (venta) =>
            venta.estado ===
            "Completado"
        )
        .reduce(
          (total, venta) =>
            total +
            venta.montoEUR,
          0
        )
        .toFixed(2)
    );
  }

  public obtenerUnidadesVendidas():
    number {
    return this.leerVentas()
      .filter(
        (venta) =>
          venta.estado ===
          "Completado"
      )
      .reduce(
        (total, venta) =>
          total + venta.cantidad,
        0
      );
  }

  public reiniciarDatos(): void {
    if (
      typeof window === "undefined"
    ) {
      return;
    }

    localStorage.removeItem(
      this.claveProductos
    );

    localStorage.removeItem(
      this.claveVentas
    );

    this.inicializarDatos();
  }

  private validarProducto(
    producto: NuevoProducto
  ): void {
    if (!producto.nombre.trim()) {
      throw new Error(
        "Debe ingresar el nombre del producto."
      );
    }

    if (producto.costoCNY <= 0) {
      throw new Error(
        "El costo CNY debe ser mayor que cero."
      );
    }

    if (producto.precioEUR <= 0) {
      throw new Error(
        "El precio EUR debe ser mayor que cero."
      );
    }

    if (
      !Number.isInteger(producto.stock) ||
      producto.stock < 0
    ) {
      throw new Error(
        "El stock debe ser un número entero mayor o igual que cero."
      );
    }

    if (!producto.proveedor.trim()) {
      throw new Error(
        "Debe ingresar el proveedor."
      );
    }

    if (!producto.fechaImportacion) {
      throw new Error(
        "Debe ingresar la fecha de importación."
      );
    }
  }

  private generarFactura(
    filialCodigo: string,
    numero: number
  ): string {
    const anio =
      this.obtenerFechaLocalISO()
        .slice(0, 4);

    return (
      `FAC-${filialCodigo}-${anio}-` +
      String(numero).padStart(
        4,
        "0"
      )
    );
  }

  private leerProductos(): Producto[] {
    if (
      typeof window === "undefined"
    ) {
      return this.productosIniciales();
    }

    const contenido =
      localStorage.getItem(
        this.claveProductos
      );

    if (!contenido) {
      return this.productosIniciales();
    }

    try {
      return JSON.parse(
        contenido
      ) as Producto[];
    } catch {
      return this.productosIniciales();
    }
  }

  private leerVentas(): Venta[] {
    if (
      typeof window === "undefined"
    ) {
      return this.ventasIniciales();
    }

    const contenido =
      localStorage.getItem(
        this.claveVentas
      );

    if (!contenido) {
      return this.ventasIniciales();
    }

    try {
      const ventas = JSON.parse(
        contenido
      ) as Venta[];

      const fechaActual =
        this.obtenerFechaLocalISO();

      let requiereCorreccion = false;

      const ventasCorregidas =
        ventas.map((venta) => {
          if (venta.fecha <= fechaActual) {
            return venta;
          }

          requiereCorreccion = true;

          return {
            ...venta,
            fecha: fechaActual
          };
        });

      if (requiereCorreccion) {
        this.guardarVentas(
          ventasCorregidas
        );
      }

      return ventasCorregidas;
    } catch {
      return this.ventasIniciales();
    }
  }

  private obtenerFechaLocalISO(
    fecha = new Date()
  ): string {
    const partes =
      new Intl.DateTimeFormat(
        "en-US",
        {
          timeZone: "America/Lima",
          year: "numeric",
          month: "2-digit",
          day: "2-digit"
        }
      ).formatToParts(fecha);

    const valores =
      Object.fromEntries(
        partes.map((parte) => [
          parte.type,
          parte.value
        ])
      );

    return (
      `${valores.year}-` +
      `${valores.month}-` +
      `${valores.day}`
    );
  }

  private guardarProductos(
    productos: Producto[]
  ): void {
    if (
      typeof window === "undefined"
    ) {
      return;
    }

    localStorage.setItem(
      this.claveProductos,
      JSON.stringify(productos)
    );
  }

  private guardarVentas(
    ventas: Venta[]
  ): void {
    if (
      typeof window === "undefined"
    ) {
      return;
    }

    localStorage.setItem(
      this.claveVentas,
      JSON.stringify(ventas)
    );
  }

  private inicializarDatos(): void {
    if (
      typeof window === "undefined"
    ) {
      return;
    }

    if (
      !localStorage.getItem(
        this.claveProductos
      )
    ) {
      this.guardarProductos(
        this.productosIniciales()
      );
    }

    if (
      !localStorage.getItem(
        this.claveVentas
      )
    ) {
      this.guardarVentas(
        this.ventasIniciales()
      );
    }
  }

  private productosIniciales():
    Producto[] {
    return [
      {
        id: "producto-001",
        codigo: "PROD-001",
        nombre:
          "Laptop UltraBook X15 Pro",
        descripcion:
          "Core i7 13th Gen, 16GB RAM, 512GB SSD",
        categoria: "Laptop",
        costoCNY: 3200,
        precioEUR: 689,
        proveedor:
          "Shenzhen TechMfg Co.",
        fechaImportacion:
          "2025-01-12",
        stock: 245
      },
      {
        id: "producto-002",
        codigo: "PROD-002",
        nombre:
          "Laptop WorkStation Z7",
        descripcion:
          "Core i9, 32GB RAM, 1TB NVMe",
        categoria: "Laptop",
        costoCNY: 4800,
        precioEUR: 1050,
        proveedor:
          "Guangzhou Electronics Ltd.",
        fechaImportacion:
          "2025-02-03",
        stock: 118
      },
      {
        id: "producto-003",
        codigo: "PROD-003",
        nombre:
          "Smartphone Nova S24 Ultra",
        descripcion:
          "6.7 AMOLED, 200MP, 5000mAh",
        categoria: "Smartphone",
        costoCNY: 1850,
        precioEUR: 398,
        proveedor:
          "Shenzhen TechMfg Co.",
        fechaImportacion:
          "2025-01-28",
        stock: 632
      },
      {
        id: "producto-004",
        codigo: "PROD-004",
        nombre:
          "Smartphone Nova A55",
        descripcion:
          "6.4 LCD, 64MP, 5000mAh",
        categoria: "Smartphone",
        costoCNY: 890,
        precioEUR: 198,
        proveedor:
          "Dongguan Mobile Tech",
        fechaImportacion:
          "2025-03-10",
        stock: 410
      },
      {
        id: "producto-005",
        codigo: "PROD-005",
        nombre:
          "Kit Accesorios Premium USB-C",
        descripcion:
          "Hub 7 puertos, cables y adaptadores",
        categoria: "Accesorio",
        costoCNY: 220,
        precioEUR: 54,
        proveedor:
          "Foshan Accessories Co.",
        fechaImportacion:
          "2025-02-20",
        stock: 1240
      },
      {
        id: "producto-006",
        codigo: "PROD-006",
        nombre:
          "Router WiFi 6E Mesh Pro",
        descripcion:
          "AX6000, 3 nodos, gestión cloud",
        categoria: "Red",
        costoCNY: 680,
        precioEUR: 159,
        proveedor:
          "Chengdu Network Sys.",
        fechaImportacion:
          "2025-03-01",
        stock: 88
      }
    ];
  }

  private ventasIniciales(): Venta[] {
    return [
      {
        id: "venta-001",
        factura:
          "FAC-PE-2025-0412",
        fecha: "2025-05-03",
        filialCodigo: "PE",
        filialPais: "Perú",
        monedaLocal: "PEN",
        productoId:
          "producto-003",
        productoNombre:
          "Smartphone Nova S24 Ultra",
        cantidad: 100,
        montoLocal: 168000,
        montoEUR: 41160,
        cliente: "TechStore SAC",
        metodoPago:
          "Transferencia",
        estado: "Completado"
      },
      {
        id: "venta-002",
        factura:
          "FAC-CO-2025-0187",
        fecha: "2025-05-07",
        filialCodigo: "CO",
        filialPais: "Colombia",
        monedaLocal: "COP",
        productoId:
          "producto-001",
        productoNombre:
          "Laptop UltraBook X15 Pro",
        cantidad: 40,
        montoLocal: 128000000,
        montoEUR: 29440,
        cliente:
          "Distribuidora Andina",
        metodoPago: "Tarjeta",
        estado: "Completado"
      },
      {
        id: "venta-003",
        factura:
          "FAC-ES-2025-0093",
        fecha: "2025-05-14",
        filialCodigo: "ES",
        filialPais: "España",
        monedaLocal: "EUR",
        productoId:
          "producto-002",
        productoNombre:
          "Laptop WorkStation Z7",
        cantidad: 25,
        montoLocal: 30250,
        montoEUR: 30250,
        cliente:
          "Tecnología Ibérica S.L.",
        metodoPago:
          "Transferencia",
        estado: "Completado"
      },
      {
        id: "venta-004",
        factura:
          "FAC-CL-2025-0301",
        fecha: "2025-05-18",
        filialCodigo: "CL",
        filialPais: "Chile",
        monedaLocal: "CLP",
        productoId:
          "producto-006",
        productoNombre:
          "Router WiFi 6E Mesh Pro",
        cantidad: 60,
        montoLocal: 8880000,
        montoEUR: 8880,
        cliente: "NetCom Chile",
        metodoPago: "Efectivo",
        estado: "Completado"
      },
      {
        id: "venta-005",
        factura:
          "FAC-MX-2025-0224",
        fecha: "2025-05-22",
        filialCodigo: "MX",
        filialPais: "México",
        monedaLocal: "MXN",
        productoId:
          "producto-005",
        productoNombre:
          "Kit Accesorios Premium USB-C",
        cantidad: 300,
        montoLocal: 294000,
        montoEUR: 15582,
        cliente:
          "MexTech SA de CV",
        metodoPago: "Tarjeta",
        estado: "Pendiente"
      },
      {
        id: "venta-006",
        factura:
          "FAC-PE-2025-0431",
        fecha: "2025-05-28",
        filialCodigo: "PE",
        filialPais: "Perú",
        monedaLocal: "PEN",
        productoId:
          "producto-004",
        productoNombre:
          "Smartphone Nova A55",
        cantidad: 80,
        montoLocal: 65600,
        montoEUR: 16072,
        cliente: "Celular Market",
        metodoPago:
          "Transferencia",
        estado: "Completado"
      }
    ];
  }
}
