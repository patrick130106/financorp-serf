"use client";

import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode
} from "react";

import {
  ConfiguracionGlobal,
  type DatosConfiguracion
} from "./patterns/singleton/ConfiguracionGlobal";

import {
  crearPlantillasBase,
  type PlantillaReporte
} from "./patterns/prototype/PlantillaReporte";

import {
  ComponenteReporte,
  SeccionReporte,
  crearArbolReporte,
  aplicarSeccionesPlantilla,
  actualizarEstadoSecciones,
  obtenerNombresSeleccionados
} from "./patterns/composite/ReporteComposite";

import {
  ReporteBuilder,
  DirectorReporteCorporativo,
  type ReporteConstruido
} from "./patterns/builder/ReporteBuilder";

import {
  ReporteFacade,
  type ResultadoReporteFacade
} from "./patterns/facade/ReporteFacade";

import {
  DatosService,
  type Producto as ProductoPersistente,
  type Venta as VentaPersistente
} from "./services/DatosService";

import { PdfService } from "./services/PdfService";

import {
  AuthService,
  type UsuarioSesion
} from "./services/AuthService";

import {
  ControlAccesoProxy
} from "./patterns/proxy/ControlAccesoProxy";

import {
  CategoriaFlyweightFactory
} from "./patterns/flyweight/CategoriaFlyweight";

import {
  GestorEventosDatos,
  ObservadorAuditoria,
  ObservadorCallback,
  ObservadorInventario,
  type EventoDatos
} from "./patterns/observer/EventosDatosObserver";

type Page =
  | "Dashboard"
  | "Productos"
  | "Ventas"
  | "Reportes"
  | "Configuración";

type Category =
  | "Todos"
  | "Laptop"
  | "Smartphone"
  | "Accesorio"
  | "Red";

const navegacion: {
  name: Page;
  icon: string;
}[] = [
  { name: "Dashboard", icon: "⌘" },
  { name: "Productos", icon: "◇" },
  { name: "Ventas", icon: "🛒" },
  { name: "Reportes", icon: "▤" },
  { name: "Configuración", icon: "⚙" }
];

export default function Home() {
  const gestorEventos = useMemo(
    () => GestorEventosDatos.getInstance(),
    []
  );

  const observadorAuditoria = useMemo(
    () => new ObservadorAuditoria(),
    []
  );

  const observadorInventario = useMemo(
    () => new ObservadorInventario(),
    []
  );

  const controlAcceso = useMemo(
    () => ControlAccesoProxy.getInstance(),
    []
  );

  const authService = useMemo(
    () => AuthService.getInstance(),
    []
  );

  const datosService = useMemo(
    () => DatosService.getInstance(),
    []
  );

  const [usuario, setUsuario] =
    useState<UsuarioSesion | null>(null);

  const [sesionCargada, setSesionCargada] =
    useState(false);

  const [productos, setProductos] = useState<
    ProductoPersistente[]
  >([]);

  const [ventas, setVentas] = useState<
    VentaPersistente[]
  >([]);

  const [ultimoEvento, setUltimoEvento] =
    useState<EventoDatos | null>(null);

  const [observadoresActivos, setObservadoresActivos] =
    useState(0);

  useEffect(() => {
    setUsuario(
      authService.obtenerSesion()
    );

    setSesionCargada(true);
  }, [authService]);

  useEffect(() => {
    setProductos(
      datosService.obtenerProductos()
    );

    setVentas(
      datosService.obtenerVentas()
    );
  }, [datosService]);

  useEffect(() => {
    const observadorInterfaz =
      new ObservadorCallback(
        "observador-interfaz-react",
        (evento) => {
          setProductos(
            datosService.obtenerProductos()
          );

          setVentas(
            datosService.obtenerVentas()
          );

          setUltimoEvento(evento);
        }
      );

    const cancelarInterfaz =
      gestorEventos.suscribir(
        observadorInterfaz
      );

    const cancelarAuditoria =
      gestorEventos.suscribir(
        observadorAuditoria
      );

    const cancelarInventario =
      gestorEventos.suscribir(
        observadorInventario
      );

    setObservadoresActivos(
      gestorEventos
        .cantidadObservadores()
    );

    return () => {
      cancelarInterfaz();
      cancelarAuditoria();
      cancelarInventario();
    };
  }, [
    datosService,
    gestorEventos,
    observadorAuditoria,
    observadorInventario
  ]);

  const [page, setPage] =
    useState<Page>("Dashboard");

  const [category, setCategory] =
    useState<Category>("Todos");

  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("Todas");
  const [reportStep, setReportStep] = useState(1);
  const [template, setTemplate] = useState(0);

  const [sections, setSections] = useState([
    "Ingresos por País",
    "Ingresos por Categoría",
    "Gastos de Importación (CNY)"
  ]);

  const [modal, setModal] =
    useState<"product" | "sale" | null>(null);

  const esAdministrador =
    Boolean(usuario) &&
    controlAcceso.puedeRealizar(
      "MODIFICAR_CONFIGURACION"
    );

  const puedeRegistrar =
    Boolean(usuario) &&
    controlAcceso.puedeRealizar(
      "REGISTRAR_PRODUCTO"
    );

  const puedeGenerarReportes =
    Boolean(usuario) &&
    controlAcceso.puedeRealizar(
      "GENERAR_REPORTE"
    );

  const navegacionPermitida =
    navegacion.filter(
      (item) =>
        item.name !== "Configuración" ||
        esAdministrador
    );

  const productosFiltrados = useMemo(() => {
    const texto = query.toLowerCase();

    return productos.filter((producto) => {
      const categoriaCorrecta =
        category === "Todos" ||
        producto.categoria === category;

      const busquedaCorrecta =
        producto.nombre.toLowerCase().includes(texto) ||
        producto.codigo.toLowerCase().includes(texto);

      return categoriaCorrecta && busquedaCorrecta;
    });
  }, [category, query, productos]);

  const ventasFiltradas =
    country === "Todas"
      ? ventas
      : ventas.filter(
          (venta) => venta.filialPais === country
        );

  const ventasParaReporte = useMemo(
    () =>
      ventas.map((venta) => [
        venta.factura,
        venta.fecha,
        venta.filialPais,
        venta.productoNombre,
        String(venta.cantidad),
        `${venta.montoLocal.toLocaleString()} ${venta.monedaLocal}`,
        `€ ${venta.montoEUR.toLocaleString()}`,
        venta.cliente,
        venta.metodoPago,
        venta.estado
      ]),
    [ventas]
  );

  function eliminarProducto(id: string) {
    try {
      controlAcceso.autorizar(
        "ELIMINAR_PRODUCTO"
      );
    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : "Acceso denegado."
      );

      return;
    }

    const confirmar = window.confirm(
      "¿Deseas eliminar este producto?"
    );

    if (!confirmar) {
      return;
    }

    try {
      controlAcceso.ejecutar(
        "ELIMINAR_PRODUCTO",
        () =>
          datosService.eliminarProducto(id)
      );

    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar el producto."
      );
    }
  }

  function editarProducto(id: string) {
    try {
      controlAcceso.autorizar(
        "EDITAR_PRODUCTO"
      );
    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : "Acceso denegado."
      );

      return;
    }

    const producto =
      datosService.buscarProducto(id);

    if (!producto) {
      return;
    }

    const nombre = window.prompt(
      "Nombre del producto:",
      producto.nombre
    );

    if (nombre === null) {
      return;
    }

    const precio = window.prompt(
      "Precio en EUR:",
      String(producto.precioEUR)
    );

    if (precio === null) {
      return;
    }

    const stock = window.prompt(
      "Stock disponible:",
      String(producto.stock)
    );

    if (stock === null) {
      return;
    }

    try {
      controlAcceso.ejecutar(
        "EDITAR_PRODUCTO",
        () =>
          datosService.editarProducto(
            id,
            {
              nombre,
              precioEUR: Number(precio),
              stock: Number(stock)
            }
          )
      );

    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : "No se pudo editar el producto."
      );
    }
  }

  function iniciarSesion(
    nuevaSesion: UsuarioSesion
  ) {
    setUsuario(nuevaSesion);
    setPage("Dashboard");
  }

  function cerrarSesion() {
    authService.cerrarSesion();
    setUsuario(null);
    setModal(null);
    setPage("Dashboard");
  }

  if (!sesionCargada) {
    return (
      <div className="login-page">
        <div className="login-loading">
          Cargando SERF...
        </div>
      </div>
    );
  }

  if (!usuario) {
    return (
      <Login
        authService={authService}
        onLogin={iniciarSesion}
      />
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-box">FC</span>

          <div>
            <b>FinanCorp</b>
            <small>SERF v2.1</small>
          </div>
        </div>

        <nav>
          {navegacionPermitida.map((item) => (
            <button
              key={item.name}
              className={
                page === item.name ? "active" : ""
              }
              onClick={() => setPage(item.name)}
            >
              <span className="nav-icon">
                {item.icon}
              </span>

              <span>{item.name}</span>

              {page === item.name && (
                <span className="chev">›</span>
              )}
            </button>
          ))}
        </nav>

        <div className="profile">
          <b>{usuario.nombre}</b>
          <small>
            {usuario.cargo} · {usuario.rol}
          </small>

          <button
            className="logout-button"
            onClick={cerrarSesion}
          >
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <span>
            SERF　›　<b>{page}</b>
          </span>

          <span>
            <i /> {usuario.rol} · EUR　

            <button
              className="topbar-logout"
              onClick={cerrarSesion}
            >
              Salir
            </button>
          </span>
        </header>

        <div className="content">
          {page === "Dashboard" && (
            <Dashboard
              productos={productos}
              ventas={ventas}
              ultimoEvento={ultimoEvento}
              observadoresActivos={
                observadoresActivos
              }
            />
          )}

          {page === "Productos" && (
            <Products
              category={category}
              setCategory={setCategory}
              query={query}
              setQuery={setQuery}
              data={productosFiltrados}
              open={() => setModal("product")}
              onEdit={editarProducto}
              onDelete={eliminarProducto}
              puedeRegistrar={puedeRegistrar}
              puedeEliminar={esAdministrador}
            />
          )}

          {page === "Ventas" && (
            <Sales
              country={country}
              setCountry={setCountry}
              data={ventasFiltradas}
              open={() => setModal("sale")}
              puedeRegistrar={puedeRegistrar}
            />
          )}

          {page === "Reportes" && (
            <Reports
              step={reportStep}
              setStep={setReportStep}
              template={template}
              setTemplate={setTemplate}
              sections={sections}
              setSections={setSections}
              ventas={ventasParaReporte}
              puedeGenerar={
                puedeGenerarReportes
              }
            />
          )}

          {page === "Configuración" &&
            esAdministrador && <Settings />}
        </div>
      </main>

      {modal && puedeRegistrar && (
        <Modal
          type={modal}
          close={() => setModal(null)}
          productos={productos}
        />
      )}
    </div>
  );
}

function Login({
  authService,
  onLogin
}: {
  authService: AuthService;
  onLogin: (usuario: UsuarioSesion) => void;
}) {
  const [error, setError] = useState("");
  const [mostrarClave, setMostrarClave] =
    useState(false);

  function enviar(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");

    const formulario =
      new FormData(event.currentTarget);

    try {
      const usuario =
        authService.iniciarSesion({
          correo: String(
            formulario.get("correo") ?? ""
          ),
          clave: String(
            formulario.get("clave") ?? ""
          )
        });

      onLogin(usuario);
    } catch (problema) {
      setError(
        problema instanceof Error
          ? problema.message
          : "No se pudo iniciar sesión."
      );
    }
  }

  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="login-brand">
          <span className="brand-box">FC</span>

          <div>
            <b>FinanCorp</b>
            <small>SERF v2.1</small>
          </div>
        </div>

        <div className="login-copy">
          <span>SISTEMA EMPRESARIAL</span>

          <h1>
            Reportes financieros corporativos,
            seguros y unificados.
          </h1>

          <p>
            Consolida las ventas, inventarios y
            reportes de todas las filiales desde
            una única plataforma.
          </p>
        </div>

        <small className="login-footer">
          FinanCorp S.A. · SERF Corporativo
        </small>
      </section>

      <section className="login-form-section">
        <form
          className="login-card"
          onSubmit={enviar}
        >
          <div>
            <small>ACCESO SEGURO</small>
            <h2>Iniciar sesión</h2>
            <p>
              Ingresa tus credenciales corporativas.
            </p>
          </div>

          <label>
            Correo corporativo

            <input
              name="correo"
              type="email"
              placeholder="usuario@financorp.com"
              autoComplete="username"
              required
            />
          </label>

          <label>
            Contraseña

            <div className="password-field">
              <input
                name="clave"
                type={
                  mostrarClave
                    ? "text"
                    : "password"
                }
                placeholder="Ingresa tu contraseña"
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                onClick={() =>
                  setMostrarClave(
                    (valor) => !valor
                  )
                }
              >
                {mostrarClave ? "Ocultar" : "Ver"}
              </button>
            </div>
          </label>

          {error && (
            <p className="login-error">
              {error}
            </p>
          )}

          <button
            className="primary login-submit"
            type="submit"
          >
            Ingresar al sistema
          </button>

          <div className="login-demo">
            <b>Cuenta de demostración</b>
            <span>patrick@financorp.com</span>
            <span>Admin123*</span>
          </div>
        </form>
      </section>
    </main>
  );
}

function Title({
  title,
  subtitle,
  button,
  onClick
}: {
  title: string;
  subtitle: string;
  button?: string;
  onClick?: () => void;
}) {
  return (
    <div className="title-row">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>

      {button && (
        <button
          className="primary"
          onClick={onClick}
        >
          ＋ {button}
        </button>
      )}
    </div>
  );
}

function Dashboard({
  productos,
  ventas,
  ultimoEvento,
  observadoresActivos
}: {
  productos: ProductoPersistente[];
  ventas: VentaPersistente[];
  ultimoEvento: EventoDatos | null;
  observadoresActivos: number;
}) {
  const ventasCompletadas = ventas.filter(
    (venta) => venta.estado === "Completado"
  );

  const ingresos = ventasCompletadas.reduce(
    (total, venta) => total + venta.montoEUR,
    0
  );

  const unidades = ventasCompletadas.reduce(
    (total, venta) => total + venta.cantidad,
    0
  );

  const productosCriticos = productos.filter(
    (producto) =>
      producto.stock <=
      CategoriaFlyweightFactory
        .obtener(producto.categoria)
        .obtenerLimiteCritico()
  );

  const filialesActivas =
    ConfiguracionGlobal.getInstance()
      .obtenerConfiguracion()
      .filiales.filter(
        (filial) => filial.activa
      ).length;

  return (
    <>
      <Title
        title="Panel Ejecutivo"
        subtitle="Mayo 2025 — Consolidado Corporativo · EUR"
      />

      <div className="dash-actions">
        <span>
          Singleton: ConfiguracionGlobal ✓
        </span>

        <button
          className="primary"
          onClick={() =>
            descargarArchivo(
              "reporte-financorp.txt",
              "FinanCorp — Reporte Ejecutivo"
            )
          }
        >
          ⇩ Exportar
        </button>
      </div>

      <div className="prototype-evidence">
        <b>OBSERVER PATTERN activo</b>

        <span>
          Observadores suscritos:{" "}
          {observadoresActivos}
        </span>

        <span>
          Último evento:{" "}
          {ultimoEvento
            ? `${ultimoEvento.tipo} — ${ultimoEvento.descripcion}`
            : "Esperando cambios en productos, ventas o inventario"}
        </span>
      </div>

      <section className="metrics">
        <Metric
          label="INGRESOS TOTALES (EUR)"
          value={`€ ${ingresos.toLocaleString()}`}
          trend="↗ +12.4% vs mes anterior"
          icon="↗"
        />

        <Metric
          label="UNIDADES VENDIDAS"
          value={unidades.toLocaleString()}
          trend="↗ +8.7% vs mes anterior"
          icon="◇"
        />

        <Metric
          label="FILIALES ACTIVAS"
          value={`${filialesActivas} / 5`}
          icon="◎"
        />

        <Metric
          label="STOCK CRÍTICO"
          value={`${productosCriticos.length} SKUs`}
          trend="↘ -1% vs mes anterior"
          icon="!"
          danger
        />
      </section>

      <section className="dashboard-grid">
        <div className="card chart-card">
          <h3>
            Ingresos por Filial — EUR (Ene–May 2025)
          </h3>

          <div className="legend">
            <span>■ Perú</span>
            <span>■ Colombia</span>
            <span>■ Chile</span>
            <span>■ España</span>
            <span>■ México</span>
          </div>

          <div className="bar-chart">
            {["Ene", "Feb", "Mar", "Abr", "May"].map(
              (mes, index) => (
                <div className="bar-group" key={mes}>
                  <div className="bars">
                    {[55, 38, 31, 26, 18].map(
                      (altura, barra) => (
                        <i
                          key={barra}
                          style={{
                            height:
                              altura +
                              index *
                                (14 - barra)
                          }}
                        />
                      )
                    )}
                  </div>

                  <small>{mes}</small>
                </div>
              )
            )}
          </div>
        </div>

        <div className="card donut-card">
          <h3>Distribución por Categoría</h3>

          <div className="donut">
            <div>
              <small>4 cat.</small>
              <b>100%</b>
            </div>
          </div>

          <ul>
            <li>
              <span>● Laptop</span>
              <b>42%</b>
            </li>

            <li>
              <span>● Smartphone</span>
              <b>35%</b>
            </li>

            <li>
              <span>● Accesorio</span>
              <b>14%</b>
            </li>

            <li>
              <span>● Red</span>
              <b>9%</b>
            </li>
          </ul>
        </div>
      </section>

      <div className="card table-card">
        <div className="card-head">
          <h3>Últimas Transacciones</h3>
          <span>Mayo 2025</span>
        </div>

        <table>
          <thead>
            <tr>
              <th>FACTURA</th>
              <th>FILIAL</th>
              <th>PRODUCTO</th>
              <th>CANTIDAD</th>
              <th>MONTO EUR</th>
              <th>ESTADO</th>
            </tr>
          </thead>

          <tbody>
            {ventas.slice(0, 5).map((venta) => (
              <tr key={venta.id}>
                <td className="code">
                  {venta.factura}
                </td>
                <td>{venta.filialPais}</td>
                <td>{venta.productoNombre}</td>
                <td>{venta.cantidad}</td>
                <td className="money">
                  € {venta.montoEUR.toLocaleString()}
                </td>

                <td>
                  <Status value={venta.estado} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Metric({
  label,
  value,
  trend,
  icon,
  danger
}: {
  label: string;
  value: string;
  trend?: string;
  icon: string;
  danger?: boolean;
}) {
  return (
    <div className="card metric">
      <div>
        <span>{label}</span>
        <b>{value}</b>

        {trend && (
          <small className={danger ? "danger" : ""}>
            {trend}
          </small>
        )}
      </div>

      <strong className={danger ? "danger" : ""}>
        {icon}
      </strong>
    </div>
  );
}

function Products({
  category,
  setCategory,
  query,
  setQuery,
  data,
  open,
  onEdit,
  onDelete,
  puedeRegistrar,
  puedeEliminar
}: {
  category: Category;
  setCategory: (category: Category) => void;
  query: string;
  setQuery: (query: string) => void;
  data: ProductoPersistente[];
  open: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  puedeRegistrar: boolean;
  puedeEliminar: boolean;
}) {
  const categories: Category[] = [
    "Todos",
    "Laptop",
    "Smartphone",
    "Accesorio",
    "Red"
  ];

  CategoriaFlyweightFactory.precargar();

  const estadisticasFlyweight =
    CategoriaFlyweightFactory
      .obtenerEstadisticas();

  return (
    <>
      <Title
        title="Registro de Productos"
        subtitle="Importaciones desde China · Conversión automática CNY → EUR"
        button={
          puedeRegistrar
            ? "Nuevo Producto"
            : undefined
        }
        onClick={
          puedeRegistrar
            ? open
            : undefined
        }
      />

      <div className="pattern green">
        FLYWEIGHT PATTERN　
        {estadisticasFlyweight
          .categoriasCompartidas}{" "}
        instancias compartidas para {data.length}{" "}
        productos visibles
      </div>

      <div className="filters">
        <label className="search">
          ⌕

          <input
            value={query}
            onChange={(event) =>
              setQuery(event.target.value)
            }
            placeholder="Buscar producto o código..."
          />
        </label>

        {categories.map((item) => (
          <button
            key={item}
            className={
              category === item ? "selected" : ""
            }
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="card table-card">
        <table>
          <thead>
            <tr>
              <th>CÓDIGO</th>
              <th>PRODUCTO</th>
              <th>CATEGORÍA</th>
              <th>COSTO CNY</th>
              <th>PRECIO EUR</th>
              <th>PROVEEDOR</th>
              <th>FECHA IMP.</th>
              <th>STOCK</th>
              {(puedeRegistrar ||
                puedeEliminar) && (
                <th>ACCIONES</th>
              )}
            </tr>
          </thead>

          <tbody>
            {data.map((producto) => (
              <tr key={producto.id}>
                <td className="code">
                  {producto.codigo}
                </td>

                <td>
                  <b>{producto.nombre}</b>
                  <small className="sub">
                    {producto.descripcion}
                  </small>
                </td>

                <td
                  title={
                    CategoriaFlyweightFactory
                      .obtener(
                        producto.categoria
                      )
                      .obtenerDescripcion()
                  }
                >
                  {
                    CategoriaFlyweightFactory
                      .obtener(
                        producto.categoria
                      )
                      .obtenerEtiqueta()
                  }
                </td>
                <td className="muted">
                  ¥ {producto.costoCNY.toLocaleString()}
                </td>

                <td className="money">
                  € {producto.precioEUR.toLocaleString()}
                </td>

                <td>{producto.proveedor}</td>

                <td className="muted">
                  {producto.fechaImportacion}
                </td>

                <td
                  className={
                    producto.stock <=
                    CategoriaFlyweightFactory
                      .obtener(
                        producto.categoria
                      )
                      .obtenerLimiteCritico()
                      ? "stock danger"
                      : "stock"
                  }
                >
                  {producto.stock}
                </td>

                {(puedeRegistrar ||
                  puedeEliminar) && (
                  <td>
                    <div className="table-actions">
                      {puedeRegistrar && (
                        <button
                          onClick={() =>
                            onEdit(producto.id)
                          }
                        >
                          Editar
                        </button>
                      )}

                      {puedeEliminar && (
                        <button
                          className="delete-button"
                          onClick={() =>
                            onDelete(producto.id)
                          }
                        >
                          Eliminar
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Sales({
  country,
  setCountry,
  data,
  open,
  puedeRegistrar
}: {
  country: string;
  setCountry: (country: string) => void;
  data: VentaPersistente[];
  open: () => void;
  puedeRegistrar: boolean;
}) {
  const countries = [
    "Todas",
    "Perú",
    "Colombia",
    "Chile",
    "España",
    "México"
  ];

  const total = data
    .reduce(
      (acumulado, venta) =>
        acumulado + venta.montoEUR,
      0
    )
    .toLocaleString();

  return (
    <>
      <Title
        title="Módulo de Ventas"
        subtitle="Registro de transacciones · Conversión automática a EUR"
        button={
          puedeRegistrar
            ? "Nueva Venta"
            : undefined
        }
        onClick={
          puedeRegistrar
            ? open
            : undefined
        }
      />

      <div className="sales-filter">
        <div className="filters">
          {countries.map((item) => (
            <button
              key={item}
              className={
                country === item ? "selected" : ""
              }
              onClick={() => setCountry(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <span>
          Total filtrado: <b>€ {total}</b>
        </span>
      </div>

      <div className="card table-card">
        <table>
          <thead>
            <tr>
              <th>FACTURA</th>
              <th>FECHA</th>
              <th>FILIAL</th>
              <th>PRODUCTO</th>
              <th>CANT.</th>
              <th>LOCAL</th>
              <th>EUR</th>
              <th>CLIENTE</th>
              <th>PAGO</th>
              <th>ESTADO</th>
            </tr>
          </thead>

          <tbody>
            {data.map((venta) => (
              <tr key={venta.id}>
                <td className="code">
                  {venta.factura}
                </td>
                <td className="muted">
                  {venta.fecha}
                </td>
                <td>{venta.filialPais}</td>
                <td>{venta.productoNombre}</td>
                <td>{venta.cantidad}</td>
                <td className="muted">
                  {venta.montoLocal.toLocaleString()}{" "}
                  {venta.monedaLocal}
                </td>
                <td className="money">
                  € {venta.montoEUR.toLocaleString()}
                </td>
                <td>{venta.cliente}</td>
                <td className="muted">
                  {venta.metodoPago}
                </td>

                <td>
                  <Status value={venta.estado} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Reports({
  step,
  setStep,
  template,
  setTemplate,
  sections,
  setSections,
  ventas,
  puedeGenerar
}: {
  step: number;
  setStep: (step: number) => void;
  template: number;
  setTemplate: (template: number) => void;
  sections: string[];
  setSections: (sections: string[]) => void;
  ventas: string[][];
  puedeGenerar: boolean;
}) {
  const pasos = [
    ["Plantilla", "Prototype Pattern"],
    ["Secciones", "Composite Pattern"],
    ["Decoradores", "Decorator Pattern"],
    ["Vista Previa", "Builder Pattern"],
    ["Generar", "Facade Pattern"]
  ];

  const configuracion =
    ConfiguracionGlobal
      .getInstance()
      .obtenerConfiguracion();

  const totalIngresosReporte = useMemo(
    () =>
      ventas
        .filter(
          (fila) =>
            String(fila[9] ?? "")
              .trim()
              .toLowerCase() ===
            "completado"
        )
        .reduce((total, fila) => {
          const monto = Number(
            String(fila[6] ?? "0")
              .replace(/[^\d,.-]/g, "")
              .replace(/,/g, "")
          );

          return total + (
            Number.isFinite(monto)
              ? monto
              : 0
          );
        }, 0),
    [ventas]
  );

  const unidadesVendidasReporte = useMemo(
    () =>
      ventas
        .filter(
          (fila) =>
            String(fila[9] ?? "")
              .trim()
              .toLowerCase() ===
            "completado"
        )
        .reduce((total, fila) => {
          const cantidad =
            Number(fila[4] ?? 0);

          return total + (
            Number.isFinite(cantidad)
              ? cantidad
              : 0
          );
        }, 0),
    [ventas]
  );

  const plantillasBase = useMemo(
    () => crearPlantillasBase(),
    []
  );

  const [plantillaClonada, setPlantillaClonada] =
    useState<PlantillaReporte>(() =>
      plantillasBase[template].clone()
    );

  const [arbolReporte, setArbolReporte] =
    useState<SeccionReporte>(() => {
      const arbol = crearArbolReporte();

      aplicarSeccionesPlantilla(
        arbol,
        sections
      );

      return arbol;
    });

  const [incluirMarcaAgua, setIncluirMarcaAgua] =
    useState(true);

  const [
    incluirFirmaDigital,
    setIncluirFirmaDigital
  ] = useState(true);

  const [
    incluirConfidencialidad,
    setIncluirConfidencialidad
  ] = useState(false);

  const [
    resultadoFacade,
    setResultadoFacade
  ] = useState<ResultadoReporteFacade | null>(
    null
  );

  const [errorFacade, setErrorFacade] =
    useState("");

  const [, refrescarComposite] = useState(0);

  function construirConBuilder():
    ReporteConstruido {
    const builder =
      new ReporteBuilder();

    const director =
      new DirectorReporteCorporativo(
        builder
      );

    return director.construirReporteCompleto({
      empresa: "FinanCorp S.A.",
      titulo: plantillaClonada.nombre,
      periodo: plantillaClonada.periodo,
      moneda: plantillaClonada.moneda,
      secciones: sections,
      ventas,

      resumen: {
        totalIngresos: totalIngresosReporte,
        unidadesVendidas:
          unidadesVendidasReporte,
        variacionPorcentual: 12.4,
        moneda: plantillaClonada.moneda
      },

      decoradores: {
        marcaAgua:
          incluirMarcaAgua
            ? configuracion.marcaAgua
            : undefined,

        firmaDigital:
          incluirFirmaDigital
            ? configuracion.firmaDigital
            : undefined,

        clasificacion:
          incluirConfidencialidad
            ? "CORPORATIVO"
            : undefined
      }
    });
  }

  function seleccionarPlantilla(index: number) {
    const original = plantillasBase[index];
    const clon = original.clone();
    const nuevoArbol = crearArbolReporte();

    aplicarSeccionesPlantilla(
      nuevoArbol,
      clon.seccionesPredeterminadas
    );

    setTemplate(index);
    setPlantillaClonada(clon);
    setArbolReporte(nuevoArbol);

    setSections(
      obtenerNombresSeleccionados(
        nuevoArbol
      )
    );
  }

  function seleccionarNodo(
    id: string,
    seleccionado: boolean
  ) {
    const componente =
      arbolReporte.buscar(id);

    if (!componente) {
      return;
    }

    componente.seleccionar(seleccionado);
    actualizarEstadoSecciones(arbolReporte);

    setSections(
      obtenerNombresSeleccionados(
        arbolReporte
      )
    );

    refrescarComposite(
      (version) => version + 1
    );
  }

  function obtenerCadenaDecoradores() {
    const cadena = ["ReporteBase"];

    if (incluirConfidencialidad) {
      cadena.push("ConfidencialDecorator");
    }

    if (incluirMarcaAgua) {
      cadena.push("MarcaAguaDecorator");
    }

    if (incluirFirmaDigital) {
      cadena.push("FirmaDigitalDecorator");
    }

    cadena.push("output()");

    return cadena.join(" → ");
  }

  function reiniciarReporte() {
    const clon =
      plantillasBase[0].clone();

    const arbol = crearArbolReporte();

    aplicarSeccionesPlantilla(
      arbol,
      clon.seccionesPredeterminadas
    );

    setTemplate(0);
    setPlantillaClonada(clon);
    setArbolReporte(arbol);

    setSections(
      obtenerNombresSeleccionados(arbol)
    );

    setIncluirMarcaAgua(true);
    setIncluirFirmaDigital(true);
    setIncluirConfidencialidad(false);
    setResultadoFacade(null);
    setErrorFacade("");
    setStep(1);
  }

  function generarConFacade() {
    setErrorFacade("");

    const controlAcceso =
      ControlAccesoProxy.getInstance();

    try {
      controlAcceso.autorizar(
        "GENERAR_REPORTE"
      );
    } catch (error) {
      setErrorFacade(
        error instanceof Error
          ? error.message
          : "Acceso denegado."
      );

      return;
    }

    const facade = new ReporteFacade();

    const solicitud = {
      plantilla: plantillasBase[template],
      secciones: sections,
      ventas,
      incluirMarcaAgua,
      incluirFirmaDigital,
      incluirConfidencialidad
    };

    const errores =
      facade.validarSolicitud(solicitud);

    if (errores.length > 0) {
      setErrorFacade(errores.join(" "));
      return;
    }

    try {
      const resultado =
        controlAcceso.ejecutar(
          "GENERAR_REPORTE",
          () =>
            facade.generarReporteCompleto(
              solicitud
            )
        );

      setResultadoFacade(resultado);
      setStep(5);
    } catch (error) {
      setErrorFacade(
        error instanceof Error
          ? error.message
          : "No se pudo generar el reporte."
      );
    }
  }

  const reporteConstruido =
    construirConBuilder();

  if (step === 5) {
    if (!resultadoFacade) {
      return (
        <>
          <Title
            title="Generación de Reportes Financieros"
            subtitle="No existe un reporte generado"
          />

          <div className="settings-message error-message">
            Primero debe completar el proceso de
            generación.
          </div>

          <div className="report-actions">
            <button
              onClick={() => setStep(4)}
            >
              ← Volver a Vista Previa
            </button>
          </div>
        </>
      );
    }

    return (
      <>
        <Title
          title="Generación de Reportes Financieros"
          subtitle="Flujo automatizado · Patrones GoF y GRASP integrados"
        />

        <Stepper steps={pasos} step={step} />

        <div className="pattern green">
          FACADE PATTERN　
          ReporteFacade.generarReporteCompleto()
        </div>

        <div className="card success">
          <div className="success-icon">✓</div>

          <h2>Reporte Generado Exitosamente</h2>

          <p>
            {
              resultadoFacade.reporteConstruido
                .encabezado.titulo
            }
            {" — "}
            {
              resultadoFacade.reporteConstruido
                .encabezado.periodo
            }
          </p>

          <div className="facade-operation">
            <b>Operación Facade:</b>
            <code>
              {resultadoFacade.idOperacion}
            </code>

            <span>
              Punto único de acceso ejecutado
              correctamente
            </span>
          </div>

          <div className="success-grid">
            <span>
              <b>Plantilla clonada</b>
              <small>Prototype ✓</small>
            </span>

            <span>
              <b>
                {
                  resultadoFacade
                    .reporteConstruido
                    .secciones.length
                }
                {" "}secciones
              </b>

              <small>Composite ✓</small>
            </span>

            <span>
              <b>
                {incluirMarcaAgua
                  ? "Marca de agua"
                  : "Sin marca"}
              </b>

              <small>Decorator ✓</small>
            </span>

            <span>
              <b>Proceso coordinado</b>
              <small>Facade ✓</small>
            </span>
          </div>

          <div className="facade-steps">
            <h3>Operaciones coordinadas por Facade</h3>

            {resultadoFacade.pasosEjecutados.map(
              (paso, index) => (
                <div key={paso}>
                  <span>{index + 1}</span>
                  <b>{paso}</b>
                  <small>✓</small>
                </div>
              )
            )}
          </div>

          <div>
            <button
              className="primary"
              onClick={() =>
                PdfService.generar(resultadoFacade)
              }
            >
              ⇩ Descargar PDF
            </button>

            {" "}

            <button onClick={reiniciarReporte}>
              ↻ Nuevo Reporte
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Title
        title="Generación de Reportes Financieros"
        subtitle="Flujo automatizado · Patrones GoF y GRASP integrados"
      />

      <Stepper steps={pasos} step={step} />

      {step === 1 && (
        <>
          <div className="pattern">
            PROTOTYPE PATTERN　Seleccione una
            plantilla base para clonar
          </div>

          <div className="template-grid">
            {plantillasBase.map((item, index) => (
              <button
                className={
                  "card template " +
                  (template === index
                    ? "chosen"
                    : "")
                }
                key={item.id}
                onClick={() =>
                  seleccionarPlantilla(index)
                }
              >
                <span>▤</span>

                {template === index && <i>✓</i>}

                <b>{item.nombre}</b>
                <small>{item.periodo}</small>

                <small>
                  clone() → nueva instancia
                </small>
              </button>
            ))}
          </div>

          <div className="prototype-evidence">
            <b>
              Instancia clonada correctamente
            </b>

            <span>
              Plantilla original:{" "}
              {
                plantillaClonada.idPlantillaOriginal
              }
            </span>

            <span>
              Nueva instancia:{" "}
              {plantillaClonada.id}
            </span>

            <span>Estado: Clon independiente</span>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <div className="pattern purple">
            COMPOSITE PATTERN　Estructura
            jerárquica
          </div>

          <div className="card composite-container">
            <div className="composite-description">
              ReporteComposite — cada nodo puede ser
              una rama o una hoja.
            </div>

            <div className="composite-tree">
              {arbolReporte
                .obtenerHijos()
                .map((componente) => (
                  <NodoComposite
                    key={componente.obtenerId()}
                    componente={componente}
                    onToggle={seleccionarNodo}
                  />
                ))}
            </div>

            <div className="composite-summary">
              <span>
                <b>{sections.length}</b>{" "}
                subsecciones activas
              </span>

              <code>
                Component.render() → recursivo
              </code>
            </div>
          </div>
        </>
      )}

      {step === 3 && (
        <>
          <div className="pattern amber">
            DECORATOR PATTERN　Características extra
            sin modificar el reporte original
          </div>

          <div className="decorator-chain">
            <span>Cadena de decoradores:</span>

            <code>
              {obtenerCadenaDecoradores()}
            </code>
          </div>

          <div className="decorator-grid">
            <label
              className={
                "card decorator " +
                (incluirMarcaAgua
                  ? "decorator-enabled"
                  : "")
              }
            >
              <span>
                ♨　<b>Marca de Agua</b>

                <input
                  type="checkbox"
                  checked={incluirMarcaAgua}
                  onChange={(event) =>
                    setIncluirMarcaAgua(
                      event.target.checked
                    )
                  }
                />
              </span>

              <code>
                {configuracion.marcaAgua}
              </code>
            </label>

            <label
              className={
                "card decorator " +
                (incluirFirmaDigital
                  ? "decorator-enabled"
                  : "")
              }
            >
              <span>
                ▧　<b>Firma Digital</b>

                <input
                  type="checkbox"
                  checked={
                    incluirFirmaDigital
                  }
                  onChange={(event) =>
                    setIncluirFirmaDigital(
                      event.target.checked
                    )
                  }
                />
              </span>

              <code>
                {configuracion.firmaDigital}
              </code>
            </label>
          </div>

          <label className="confidential-option">
            <input
              type="checkbox"
              checked={incluirConfidencialidad}
              onChange={(event) =>
                setIncluirConfidencialidad(
                  event.target.checked
                )
              }
            />

            Aplicar clasificación confidencial
          </label>
        </>
      )}

      {step === 4 && (
        <>
          <div className="pattern green">
            BUILDER PATTERN　ReporteBuilder ensambla
            el contenido paso a paso
          </div>

          <div className="builder-evidence">
            <b>Cadena de construcción:</b>

            <code>
              {reporteConstruido.pasosConstruccion
                .join(" → ")}
            </code>
          </div>

          <div className="card report-preview">
            {reporteConstruido.decoradores
              .clasificacion && (
              <div className="confidential-label">
                CLASIFICACIÓN:{" "}
                {
                  reporteConstruido.decoradores
                    .clasificacion
                }
              </div>
            )}

            {reporteConstruido.decoradores
              .marcaAgua && (
              <div className="preview-watermark">
                {
                  reporteConstruido.decoradores
                    .marcaAgua
                }
              </div>
            )}

            <small>
              {
                reporteConstruido.encabezado
                  .empresa
              }
              {" — REPORTE CORPORATIVO"}
            </small>

            <h2>
              {
                reporteConstruido.encabezado
                  .titulo
              }
            </h2>

            <p>
              Período:{" "}
              {
                reporteConstruido.encabezado
                  .periodo
              }
              {" · Moneda: "}
              {
                reporteConstruido.encabezado
                  .moneda
              }
            </p>

            {reporteConstruido.secciones.map(
              (seccion, index) => (
                <div
                  className="preview-row"
                  key={seccion}
                >
                  {index + 1}.　◇　<b>{seccion}</b>
                  <Status value="Listo" />
                </div>
              )
            )}

            <div className="builder-table-info">
              <span>
                Tablas construidas:{" "}
                <b>
                  {
                    reporteConstruido.tablas
                      .length
                  }
                </b>
              </span>

              <span>
                Filas de ventas:{" "}
                <b>
                  {
                    reporteConstruido.tablas[0]
                      ?.filas.length
                  }
                </b>
              </span>

              <span>
                Estado:{" "}
                <b>
                  {reporteConstruido.completado
                    ? "Completo"
                    : "Incompleto"}
                </b>
              </span>
            </div>

            <div className="summary">
              <b>
                €{" "}
                {reporteConstruido.resumen
                  .totalIngresos.toLocaleString()}
                <small>Total Ingresos</small>
              </b>

              <b>
                {
                  reporteConstruido.resumen
                    .unidadesVendidas
                }

                <small>Unidades Vendidas</small>
              </b>

              <b>
                +
                {
                  reporteConstruido.resumen
                    .variacionPorcentual
                }
                %

                <small>
                  Vs. Período Anterior
                </small>
              </b>
            </div>

            {reporteConstruido.decoradores
              .firmaDigital && (
              <div className="preview-signature">
                ◯ Firmado digitalmente:{" "}
                {
                  reporteConstruido.decoradores
                    .firmaDigital
                }
              </div>
            )}
          </div>
        </>
      )}

      <div className="report-actions">
        <button
          disabled={step === 1}
          onClick={() => setStep(step - 1)}
        >
          ← Atrás
        </button>

        <button
          className="primary"
          disabled={
            step === 4 &&
            !puedeGenerar
          }
          onClick={
            step === 4
              ? generarConFacade
              : () => setStep(step + 1)
          }
        >
          {step === 4
            ? "Generar Reporte"
            : "Siguiente"}{" "}
          　›
        </button>
      </div>

      {errorFacade && (
        <p className="settings-message error-message">
          {errorFacade}
        </p>
      )}

      {step === 4 && !puedeGenerar && (
        <p className="settings-message error-message">
          Solo los roles Administrador y Analista
          pueden generar el reporte final.
        </p>
      )}
    </>
  );
}

function NodoComposite({
  componente,
  onToggle
}: {
  componente: ComponenteReporte;
  onToggle: (
    id: string,
    seleccionado: boolean
  ) => void;
}) {
  const esSeccion =
    componente instanceof SeccionReporte;

  const hijos = componente.obtenerHijos();

  let contenidoHijos: ReactNode = null;

  if (esSeccion && hijos.length > 0) {
    contenidoHijos = (
      <div className="composite-children">
        {hijos.map((hijo) => (
          <NodoComposite
            key={hijo.obtenerId()}
            componente={hijo}
            onToggle={onToggle}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className={
        esSeccion
          ? "composite-node composite-section"
          : "composite-node composite-leaf"
      }
    >
      <label>
        <input
          type="checkbox"
          checked={componente.estaSeleccionado()}
          onChange={(event) =>
            onToggle(
              componente.obtenerId(),
              event.target.checked
            )
          }
        />

        <span className="composite-icon">
          {esSeccion ? "▣" : "□"}
        </span>

        <b>{componente.obtenerNombre()}</b>

        {esSeccion && (
          <small>
            [{hijos.length} hijos]
          </small>
        )}
      </label>

      {contenidoHijos}
    </div>
  );
}

function Stepper({
  steps,
  step
}: {
  steps: string[][];
  step: number;
}) {
  return (
    <div className="card stepper">
      {steps.map((item, index) => (
        <div
          className={
            index + 1 <= step ? "done" : ""
          }
          key={item[0]}
        >
          <span>
            {index + 1 < step
              ? "✓"
              : index + 1}
          </span>

          <b>{item[0]}</b>
          <small>{item[1]}</small>
        </div>
      ))}
    </div>
  );
}

function Settings() {
  const singleton =
    ConfiguracionGlobal.getInstance();

  const [configuracion, setConfiguracion] =
    useState<DatosConfiguracion>(() =>
      singleton.obtenerConfiguracion()
    );

  const [guardado, setGuardado] =
    useState(false);

  const [error, setError] =
    useState("");

  function modificarCampo(
    campo:
      | "monedaCorporativa"
      | "formatoFecha"
      | "marcaAgua"
      | "firmaDigital",
    valor: string
  ) {
    setConfiguracion((anterior) => ({
      ...anterior,
      [campo]: valor
    }));
  }

  function modificarTipoCambio(
    moneda: string,
    valor: string
  ) {
    setConfiguracion((anterior) => ({
      ...anterior,

      tiposCambio:
        anterior.tiposCambio.map((tipo) =>
          tipo.moneda === moneda
            ? {
                ...tipo,
                valorEUR: Number(valor)
              }
            : tipo
        )
    }));
  }

  function guardarConfiguracion() {
    setError("");

    const controlAcceso =
      ControlAccesoProxy.getInstance();

    try {
      controlAcceso.autorizar(
        "MODIFICAR_CONFIGURACION"
      );
    } catch (problema) {
      setError(
        problema instanceof Error
          ? problema.message
          : "Acceso denegado."
      );

      return;
    }

    const cambioInvalido =
      configuracion.tiposCambio.some(
        (tipo) => tipo.valorEUR <= 0
      );

    if (cambioInvalido) {
      setError(
        "Los tipos de cambio deben ser mayores que cero."
      );

      return;
    }

    controlAcceso.ejecutar(
      "MODIFICAR_CONFIGURACION",
      () =>
        singleton.actualizarConfiguracion(
          configuracion
        )
    );

    GestorEventosDatos
      .getInstance()
      .notificar({
        tipo:
          "CONFIGURACION_ACTUALIZADA",
        entidadId:
          "configuracion-global",
        descripcion:
          "Configuración corporativa actualizada",
        datos: {
          moneda:
            configuracion.monedaCorporativa,
          anioFiscal:
            configuracion.anioFiscal
        }
      });

    setGuardado(true);

    window.setTimeout(() => {
      setGuardado(false);
    }, 2500);
  }

  return (
    <>
      <Title
        title="Configuración Global"
        subtitle="Singleton · Una única instancia compartida en todo el sistema"
      />

      <div className="singleton">
        ♢　<b>Patrón Singleton activo:</b>{" "}
        ConfiguracionGlobal.getInstance()
      </div>

      <div className="settings-grid">
        <section className="card form-card">
          <h3>◎　Configuración de Monedas</h3>

          <label>
            Moneda corporativa

            <select
              value={
                configuracion.monedaCorporativa
              }
              onChange={(event) =>
                modificarCampo(
                  "monedaCorporativa",
                  event.target.value
                )
              }
            >
              <option value="EUR">
                EUR — Euro
              </option>
            </select>
          </label>

          <h4>Tipos de cambio hacia EUR</h4>

          {configuracion.tiposCambio.map(
            (tipo) => (
              <div className="rate" key={tipo.moneda}>
                <input
                  value={`1 ${tipo.moneda}`}
                  readOnly
                />

                <span>=</span>

                <input
                  type="number"
                  min="0"
                  step="0.00001"
                  value={tipo.valorEUR}
                  onChange={(event) =>
                    modificarTipoCambio(
                      tipo.moneda,
                      event.target.value
                    )
                  }
                />

                <span>EUR</span>
              </div>
            )
          )}
        </section>

        <section className="card form-card">
          <h3>⚙　Parámetros Corporativos</h3>

          <label>
            Formato de fecha

            <select
              value={configuracion.formatoFecha}
              onChange={(event) =>
                modificarCampo(
                  "formatoFecha",
                  event.target.value
                )
              }
            >
              <option value="DD/MM/YYYY">
                DD/MM/YYYY
              </option>

              <option value="YYYY-MM-DD">
                YYYY-MM-DD
              </option>
            </select>
          </label>

          <label>
            Año fiscal

            <input
              type="number"
              value={configuracion.anioFiscal}
              onChange={(event) =>
                setConfiguracion((anterior) => ({
                  ...anterior,
                  anioFiscal:
                    Number(event.target.value)
                }))
              }
            />
          </label>

          <label>
            Texto de marca de agua

            <input
              value={configuracion.marcaAgua}
              onChange={(event) =>
                modificarCampo(
                  "marcaAgua",
                  event.target.value
                )
              }
            />
          </label>

          <label>
            Firma digital

            <input
              value={configuracion.firmaDigital}
              onChange={(event) =>
                modificarCampo(
                  "firmaDigital",
                  event.target.value
                )
              }
            />
          </label>
        </section>
      </div>

      <section className="card branches">
        <h3>▥　Filiales Registradas</h3>

        <div>
          {configuracion.filiales.map((filial) => (
            <span key={filial.codigo}>
              <b>{filial.codigo}</b>
              {filial.pais}

              <small>
                {filial.activa
                  ? "● Activa"
                  : "○ Inactiva"}
              </small>
            </span>
          ))}
        </div>
      </section>

      {error && (
        <p className="settings-message error-message">
          {error}
        </p>
      )}

      {guardado && (
        <p className="settings-message success-message">
          ✓ Configuración guardada correctamente
        </p>
      )}

      <div className="save-row">
        <button
          className="primary"
          onClick={guardarConfiguracion}
        >
          ✓　Guardar configuración
        </button>
      </div>
    </>
  );
}

function Modal({
  type,
  close,
  productos
}: {
  type: "product" | "sale";
  close: () => void;
  productos: ProductoPersistente[];
}) {
  const [error, setError] = useState("");

  function guardar(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");

    const formulario =
      new FormData(event.currentTarget);

    const servicio =
      DatosService.getInstance();

    const controlAcceso =
      ControlAccesoProxy.getInstance();

    try {
      if (type === "product") {
        controlAcceso.ejecutar(
          "REGISTRAR_PRODUCTO",
          () =>
            servicio.crearProducto({
              nombre: String(
                formulario.get("nombre") ?? ""
              ),
              descripcion: String(
                formulario.get("descripcion") ?? ""
              ),
              categoria: String(
                formulario.get("categoria")
              ) as
                | "Laptop"
                | "Smartphone"
                | "Accesorio"
                | "Red",
              costoCNY: Number(
                formulario.get("costoCNY")
              ),
              precioEUR: Number(
                formulario.get("precioEUR")
              ),
              proveedor: String(
                formulario.get("proveedor") ?? ""
              ),
              fechaImportacion: String(
                formulario.get(
                  "fechaImportacion"
                ) ?? ""
              ),
              stock: Number(
                formulario.get("stock")
              )
            })
        );
      } else {
        controlAcceso.ejecutar(
          "REGISTRAR_VENTA",
          () =>
            servicio.registrarVenta({
              productoId: String(
                formulario.get("productoId")
              ),
              filialCodigo: String(
                formulario.get("filialCodigo")
              ),
              cantidad: Number(
                formulario.get("cantidad")
              ),
              montoLocal: Number(
                formulario.get("montoLocal")
              ),
              cliente: String(
                formulario.get("cliente") ?? ""
              ),
              metodoPago: String(
                formulario.get("metodoPago")
              ) as
                | "Transferencia"
                | "Tarjeta"
                | "Efectivo",
              estado: String(
                formulario.get("estado")
              ) as
                | "Completado"
                | "Pendiente"
            })
        );
      }

      close();
    } catch (problema) {
      setError(
        problema instanceof Error
          ? problema.message
          : "No se pudo guardar la información."
      );
    }
  }

  const configuracion =
    ConfiguracionGlobal.getInstance()
      .obtenerConfiguracion();

  return (
    <div
      className="modal-bg"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) {
          close();
        }
      }}
    >
      <form
        className="modal"
        onSubmit={guardar}
      >
        <div className="modal-head">
          <h2>
            {type === "product"
              ? "Nuevo Producto"
              : "Nueva Venta"}
          </h2>

          <button type="button" onClick={close}>
            ×
          </button>
        </div>

        {type === "product" ? (
          <>
            <label>
              Nombre
              <input
                name="nombre"
                required
                placeholder="Nombre del producto"
              />
            </label>

            <label>
              Descripción
              <input
                name="descripcion"
                required
                placeholder="Características principales"
              />
            </label>

            <label>
              Categoría

              <select name="categoria">
                <option>Laptop</option>
                <option>Smartphone</option>
                <option>Accesorio</option>
                <option>Red</option>
              </select>
            </label>

            <div className="two">
              <label>
                Costo CNY
                <input
                  name="costoCNY"
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                />
              </label>

              <label>
                Precio EUR
                <input
                  name="precioEUR"
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                />
              </label>
            </div>

            <label>
              Proveedor
              <input name="proveedor" required />
            </label>

            <div className="two">
              <label>
                Fecha de importación
                <input
                  name="fechaImportacion"
                  type="date"
                  required
                />
              </label>

              <label>
                Stock inicial
                <input
                  name="stock"
                  type="number"
                  min="0"
                  step="1"
                  required
                />
              </label>
            </div>
          </>
        ) : (
          <>
            <label>
              Filial

              <select name="filialCodigo">
                {configuracion.filiales
                  .filter(
                    (filial) => filial.activa
                  )
                  .map((filial) => (
                    <option
                      key={filial.codigo}
                      value={filial.codigo}
                    >
                      {filial.pais} —{" "}
                      {filial.moneda}
                    </option>
                  ))}
              </select>
            </label>

            <label>
              Producto

              <select name="productoId">
                {productos.map((producto) => (
                  <option
                    key={producto.id}
                    value={producto.id}
                  >
                    {producto.nombre} — Stock:{" "}
                    {producto.stock}
                  </option>
                ))}
              </select>
            </label>

            <div className="two">
              <label>
                Cantidad
                <input
                  name="cantidad"
                  type="number"
                  min="1"
                  step="1"
                  required
                />
              </label>

              <label>
                Monto total en moneda local
                <input
                  name="montoLocal"
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                />
              </label>
            </div>

            <label>
              Cliente
              <input name="cliente" required />
            </label>

            <div className="two">
              <label>
                Método de pago
                <select name="metodoPago">
                  <option>Transferencia</option>
                  <option>Tarjeta</option>
                  <option>Efectivo</option>
                </select>
              </label>

              <label>
                Estado
                <select name="estado">
                  <option>Completado</option>
                  <option>Pendiente</option>
                </select>
              </label>
            </div>
          </>
        )}

        {error && (
          <p className="settings-message error-message">
            {error}
          </p>
        )}

        <div className="modal-actions">
          <button type="button" onClick={close}>
            Cancelar
          </button>

          <button className="primary">
            Guardar
          </button>
        </div>
      </form>
    </div>
  );
}

function Status({
  value
}: {
  value: string;
}) {
  return (
    <span
      className={
        "status " +
        (value === "Pendiente"
          ? "pending"
          : "")
      }
    >
      {value}
    </span>
  );
}

function descargarArchivo(
  nombre: string,
  contenido: string
) {
  const archivo = new Blob([contenido], {
    type: "text/plain"
  });

  const direccion =
    URL.createObjectURL(archivo);

  const enlace =
    document.createElement("a");

  enlace.href = direccion;
  enlace.download = nombre;
  enlace.click();

  URL.revokeObjectURL(direccion);
}
