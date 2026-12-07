# AndesDrive — Frontend React

Aplicación SPA desarrollada con **React + Vite** para administrar la flota de AndesDrive mediante su API REST de Spring Boot.

**Proyecto asignado:** AndesDrive (backend en el puerto `8082`).  
**Integrantes:** Sebastian Trejo, Matias Pinto, Felipe Galdames y Leonard Hernandez.

---

## 1. 🎯 Definición del Proyecto

El proyecto incluye navegación SPA, servicios Axios centralizados, formularios y tablas responsivas, alertas de errores HTTP y pruebas con Vitest. Implementa los cuatro casos de uso de la pauta: sucursales, conductores, vehículos y contratos de arriendo.

---

## 2. 📦 Dependencias Instaladas

### Producción (`dependencies`)
| Paquete | Propósito en el Proyecto |
| :--- | :--- |
| **`react` & `react-dom`** | Librería principal para la construcción de interfaces basadas en componentes y estado. |
| **`react-router-dom`** | Enrutamiento SPA (Single Page Application) para navegar entre los módulos sin recargar la página. |
| **`axios`** | Cliente HTTP para consumir los endpoints REST (`/api/v1/...`) e interceptar respuestas de error. |
| **`bootstrap` & `react-bootstrap`** | Sistema de grillas, formularios, tablas, alertas y navegación responsiva. |

### Desarrollo y Testing (`devDependencies`)
| Paquete | Propósito en el Proyecto |
| :--- | :--- |
| **`vite` & `@vitejs/plugin-react`** | Empaquetador y servidor de desarrollo ultrarrápido. |
| **`vitest` & `jsdom`** | Motor de ejecución de pruebas automatizadas con simulación de DOM en memoria. |
| **`@testing-library/react`** | Utilidades para renderizar componentes y consultar elementos como lo haría un usuario real. |
| **`@testing-library/user-event`** | Simulación realista de interacciones (clics, escritura en inputs, envío de formularios). |
| **`@testing-library/jest-dom`** | Matchers semánticos para aserciones (`toBeInTheDocument()`, `toHaveTextContent()`, etc.). |

---

## 3. 🚀 Instalación y Ejecución

1. **Instalar dependencias** desde la carpeta que contiene `package.json`:
   ```powershell
   npm.cmd ci
   ```
2. **Iniciar primero el backend** `spring-andes-drive` en el puerto `8082` y verificar que responde. En desarrollo, Vite reenvía las solicitudes `/api` a ese servidor.
3. **Levantar el frontend** (`http://localhost:5173`):
   ```powershell
   npm.cmd run dev
   ```
4. **Ejecutar las pruebas automatizadas:**
   ```powershell
   npm.cmd test
   ```

En PowerShell, usa `npm.cmd` si la política de ejecución bloquea el comando `npm`.

---

## 4. Casos de uso implementados

La URL base se configura mediante `VITE_API_BASE_URL` (por defecto, `/api/v1`). El servidor de desarrollo reenvía `/api` al backend configurado en `VITE_API_PROXY_TARGET` (por defecto, `http://localhost:8082`). Para usar otro puerto o servidor, crea `.env` a partir de `.env.example`, cambia esos valores y reinicia Vite. Si el backend está en otro origen en producción, configura `VITE_API_BASE_URL` con la URL completa de su API.

| Caso | Ruta de la aplicación | Operaciones |
| :--- | :--- | :--- |
| CU-01 Sucursales | `/sucursales` | Listar, crear y eliminar sucursales (`/api/v1/sucursales`). |
| CU-02 Conductores | `/conductores` | Listar, registrar y eliminar conductores mediante `/api/v1/clientes`. |
| CU-03 Vehículos | `/vehiculos` | Listar estado y sucursal; crear vehículo con sucursal asignada (`/api/v1/vehiculos`). |
| CU-04 Arriendos | `/arriendos` | Listar y crear contratos (`/api/v1/arriendos`); actualizar la vista de flota después de crear. |

### Relaciones y regla de negocio

Los formularios envían las relaciones como objetos anidados que contienen el identificador, no como campos `sucursalId`, `clienteId` o `vehiculoId`:

```js
{ sucursal: { id: Number(sucursalId) } }
{ cliente: { id: Number(clienteId) }, vehiculo: { id: Number(vehiculoId) } }
```

Al crear un arriendo, el backend marca el vehículo como `ARRENDADO` y calcula el total a partir de `diasArriendo` y la tarifa diaria. Si el vehículo ya está ocupado, la API responde HTTP 400 y la interfaz muestra el mensaje de error.

Los datos de sucursales, conductores, vehículos y arriendos se leen desde la base de datos del backend; este frontend no incluye registros de demostración ni los guarda localmente. Si un `GET` responde `200` con `[]`, la API está disponible pero esa base de datos no contiene registros. Crea primero una sucursal y un conductor, después un vehículo disponible y finalmente un arriendo.

### Estructura principal

* `src/api/`: configuración de Axios y servicios REST.
* `.env.example`: valores de ejemplo para configurar la URL de API y el proxy local.
* `src/components/`: navegación y alertas compartidas.
* `src/pages/`: inicio y las cuatro vistas funcionales.
* `src/tests/`: pruebas de sucursales, conductores, vehículos y arriendos con `vi.mock()`.

---

## 5. ✅ Checklist Pre-Defensa Oral
- [ ] El backend AndesDrive corre sin errores y Swagger UI responde en el puerto `8082`.
- [ ] Los cuatro módulos navegan sin recargar la página.
- [ ] Se prueba un arriendo válido y se confirma que el vehículo cambia a `ARRENDADO`.
- [ ] Se intenta arrendar un vehículo ocupado y se muestra la alerta HTTP 400.
- [ ] `npm.cmd test` finaliza en verde.
- [ ] El ZIP de entrega excluye `node_modules` e incluye los nombres de los integrantes en este README.
