# FinanCorp SERF

Sistema Empresarial de Gestión de Reportes Financieros para FinanCorp S.A.

SERF integra el registro de productos tecnológicos importados, el inventario, las ventas de las filiales y la generación automatizada de reportes financieros corporativos en euros.

## Integrantes

- Patrick Paul Garcia Quispe
- Neyler Yair Flores Iparraguirre
- Hector Chira Culquicondor
- Juan Nuñez

## Funcionalidades principales

- Inicio de sesión con cuatro roles.
- Control de permisos según el usuario autenticado.
- Dashboard ejecutivo con indicadores dinámicos.
- Registro, edición, búsqueda y filtrado de productos.
- Seguimiento del inventario y alertas de stock crítico.
- Registro de ventas por filial.
- Descuento automático del stock al registrar ventas.
- Conversión de monedas locales a euros.
- Filtrado de ventas por país.
- Configuración corporativa centralizada.
- Generación guiada de reportes financieros.
- Exportación del reporte final en formato PDF.
- Marca de agua, clasificación confidencial y firma digital.
- Persistencia local de productos, ventas y configuración.
- Interfaz responsive para escritorio, tablet y móvil.
- Pruebas unitarias automatizadas con Vitest.

## Tecnologías utilizadas

- React 19
- TypeScript 5
- Vite 8
- Vinext
- Tailwind CSS 4
- jsPDF
- jsPDF-AutoTable
- Vitest 4

## Requisitos previos

Antes de ejecutar el proyecto se debe instalar:

- Node.js 22.13.0 o superior.
- npm, incluido con Node.js.
- Visual Studio Code.
- Un navegador actualizado, preferiblemente Google Chrome o Microsoft Edge.

Descarga Node.js desde:

https://nodejs.org/

Para comprobar las versiones instaladas, abre PowerShell y ejecuta:

node --version
npm --version

La versión de Node debe ser igual o superior a:

v22.13.0

## Instalación paso a paso

### 1. Descomprimir el proyecto

Descomprime el archivo recibido en una ubicación sencilla, por ejemplo:

```text
C:\Users\TU_USUARIO\Desktop\web financorp
```

No es necesario copiar la carpeta `node_modules` dentro del archivo comprimido. Cada integrante instalará las dependencias en su computadora mediante npm.

### 2. Abrir el proyecto en Visual Studio Code

En Visual Studio Code:

1. Selecciona `Archivo`.
2. Selecciona `Abrir carpeta`.
3. Abre la carpeta `web financorp`.

### 3. Instalar las dependencias

Dentro de la raíz del proyecto presiona CTRL + Ñ y ejecuta:

npm install

Este comando instalará React, Vite, Vinext, jsPDF, Vitest y las demás dependencias declaradas en `package.json`.

Si npm muestra avisos sobre `allow-scripts`, no significa que la instalación haya fallado. Para este proyecto no es necesario aprobar manualmente esos scripts mientras `npm install`, `npm test` y `npm run dev` funcionen correctamente.

### 4. Ejecutar la aplicación

Ejecuta:

npm run dev

PowerShell mostrará una dirección local similar a:

http://localhost:5173

Abre esa dirección en el navegador.

Para detener el servidor utiliza:

Ctrl + C

## Usuarios de demostración

### Administrador

Nombre: Patrick Paul Garcia Quispe
Correo: patrick@financorp.com
Contraseña: Admin123*

Permisos:

- Acceso a todos los módulos.
- Crear y editar productos.
- Eliminar productos.
- Registrar ventas.
- Generar y descargar reportes.
- Modificar la configuración global.

### Analista

Nombre: Neyler Yair Flores Iparraguirre
Correo: neyler@financorp.com
Contraseña: Analista123*

Permisos:

- Consultar el Dashboard.
- Crear y editar productos.
- Registrar ventas.
- Generar y descargar reportes.
- No puede eliminar productos.
- No puede modificar la configuración global.

### Operador

Nombre: Hector Chira Culquicondor
Correo: hector@financorp.com
Contraseña: Operador123*

Permisos:

- Consultar el Dashboard.
- Crear y editar productos.
- Registrar ventas.
- No puede eliminar productos.
- No puede generar el reporte final.
- No puede modificar la configuración global.

### Consulta

Nombre: Juan Nuñez
Correo: juan@financorp.com
Contraseña: Consulta123*

Permisos:

- Consultar el Dashboard.
- Consultar productos y ventas.
- Revisar el flujo de reportes.
- No puede crear, editar ni eliminar información.
- No puede generar el reporte final.
- No puede modificar la configuración global.

## Scripts disponibles

### Iniciar el entorno de desarrollo

npm run dev

### Ejecutar las pruebas una vez

npm test

Resultado esperado:

Test Files  1 passed
Tests       9 passed

### Ejecutar pruebas en modo observación

npm run test:watch

Para salir del modo observación presiona:

q

### Verificar TypeScript

npx tsc --noEmit

Si el comando termina sin mensajes, no existen errores de TypeScript.

### Verificar el código con ESLint

npm run lint

### Generar una compilación

npm run build

## Pruebas de funcionamiento recomendadas

### Prueba de autenticación

1. Abre la aplicación.
2. Ingresa una contraseña incorrecta.
3. Comprueba que aparezca el mensaje de error.
4. Ingresa con una cuenta válida.
5. Cierra la sesión.
6. Comprueba que la aplicación regrese al login.

### Prueba de permisos

1. Ingresa como Administrador y verifica el acceso a Configuración.
2. Ingresa como Analista y genera un reporte.
3. Ingresa como Operador y comprueba que no pueda generar el reporte final.
4. Ingresa como Consulta y comprueba que no aparezcan botones de modificación.

### Prueba de productos e inventario

1. Ingresa como Administrador, Analista u Operador.
2. Crea un producto.
3. Edita su nombre, precio o stock.
4. Registra una venta del producto.
5. Comprueba que el stock disminuya automáticamente.
6. Intenta vender una cantidad superior al stock disponible.
7. Comprueba que aparezca la validación correspondiente.

### Prueba de reportes

1. Ingresa como Administrador o Analista.
2. Abre el módulo `Reportes`.
3. Selecciona una plantilla.
4. Selecciona las secciones.
5. Activa o desactiva los decoradores.
6. Revisa la vista previa.
7. Genera el reporte mediante Facade.
8. Descarga el PDF.
9. Verifica los totales, la tabla, la marca de agua, la firma y la numeración.

## Patrones de diseño aplicados

### Singleton

Archivo:

app/patterns/singleton/ConfiguracionGlobal.ts

Mantiene una única instancia de la configuración corporativa y permite reutilizar tipos de cambio, filiales, moneda, formato de fecha, marca de agua y firma digital.

### Prototype

Archivo:

app/patterns/prototype/PlantillaReporte.ts

Permite clonar plantillas de reportes mensuales, trimestrales y anuales sin modificar la instancia original.

### Composite

Archivo:

app/patterns/composite/ReporteComposite.ts

Representa el reporte mediante una estructura jerárquica de secciones y subsecciones.

### Decorator

Archivo:

app/patterns/decorator/ReporteDecorator.ts

Agrega marca de agua, firma digital y confidencialidad sin modificar el reporte base.

### Builder

Archivo:

app/patterns/builder/ReporteBuilder.ts

Construye el reporte paso a paso mediante encabezado, secciones, tablas, resumen y decoradores.

### Facade

Archivo:

app/patterns/facade/ReporteFacade.ts

Proporciona un único punto de acceso para coordinar Singleton, Prototype, Composite, Builder y Decorator durante la generación del reporte.

## Persistencia de información

SERF utiliza almacenamiento del navegador para la demostración:

- `localStorage`: productos, ventas y configuración.
- `sessionStorage`: usuario autenticado durante la pestaña actual.

Los datos permanecen al actualizar el navegador. La sesión se elimina al cerrar sesión o al cerrar completamente la pestaña.

Para limpiar los datos de demostración desde la consola del navegador:

```javascript
localStorage.clear();
sessionStorage.clear();
location.reload();
```

Esta acción elimina los productos, ventas, configuraciones y sesión guardados localmente.

## Estructura principal

```text
web financorp/
├── app/
│   ├── patterns/
│   │   ├── builder/
│   │   ├── composite/
│   │   ├── decorator/
│   │   ├── facade/
│   │   ├── prototype/
│   │   └── singleton/
│   ├── services/
│   │   ├── AuthService.ts
│   │   ├── DatosService.ts
│   │   └── PdfService.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── tests/
│   └── AuthService.test.ts
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```

## Solución de problemas

### PowerShell no permite ejecutar npm

Si aparece un error relacionado con `npm.ps1`, abre PowerShell como usuario normal y ejecuta:

Set-ExecutionPolicy -Scope CurrentUser RemoteSigned

Confirma con:

S

Cierra y vuelve a abrir PowerShell.

### El puerto 5173 está ocupado

Vite utilizará automáticamente otro puerto. Abre la dirección que aparezca en PowerShell.

También se puede ejecutar:

npm run dev -- --port 5174

### No se encuentran pruebas

Comprueba que el archivo esté ubicado exactamente en:

tests/AuthService.test.ts

Luego ejecuta:

npm test

### Las dependencias presentan errores

Primero intenta:

npm install

Si el proyecto fue copiado con una carpeta `node_modules` de otra computadora, elimina únicamente esa carpeta y vuelve a ejecutar:

npm install

No elimines `package.json` ni `package-lock.json`.

### Los datos anteriores siguen apareciendo

Los datos se encuentran en `localStorage`. Para restablecerlos:

1. Abre las herramientas de desarrollador con `F12`.
2. Abre la pestaña `Console`.
3. Ejecuta:

localStorage.clear();
sessionStorage.clear();
location.reload();

## Estado del proyecto

- Aplicación funcional.
- Autenticación y permisos implementados.
- Persistencia local implementada.
- Seis patrones de diseño implementados.
- Exportación PDF implementada.
- Pruebas automatizadas implementadas.
- Diseño responsive implementado.