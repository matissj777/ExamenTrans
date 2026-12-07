# Guía de estudio y guion de exposición — AndesDrive

- **Proyecto:** frontend para gestionar arriendos de vehículos de AndesDrive
- **Tecnologías:** React, Vite, React Router, Axios, React-Bootstrap y Vitest
- **Backend esperado:** Spring Boot de AndesDrive en `http://localhost:8082`
- **Objetivo:** entender el proyecto desde cero y preparar una exposición en equipo que cubra los cinco hitos de la evaluación.

> La guía describe lo que se encontró en el código. En esta sesión, Vitest aprobó 27 pruebas en 7 archivos y los cuatro `GET` principales de la API respondieron con datos. Antes de grabar, comprueben de nuevo que Docker, el backend y el frontend estén activos; completen los nombres del equipo en `README.md`.

## 1. La idea general, sin tecnicismos

AndesDrive es una aplicación para administrar una empresa de arriendo de automóviles. Desde una página web se pueden gestionar sucursales, conductores, vehículos y contratos. La página que ve la persona es el **frontend**; los datos y las reglas definitivas los maneja otro programa, el **backend**, que ofrece una API.

Una forma sencilla de imaginarlo:

- **Frontend:** el mesón donde una persona rellena formularios y ve resultados.
- **Backend:** el personal que recibe las solicitudes, valida las reglas y actualiza la información.
- **API REST:** el protocolo de comunicación entre el mesón y el backend.
- **Base de datos:** el lugar donde el backend guarda la información. Este repositorio frontend no es la base de datos.

El proyecto está hecho como una **SPA** (*Single Page Application*): carga una aplicación web y permite cambiar entre las vistas sin volver a cargar el documento completo.

## 2. Palabras que conviene conocer

| Palabra | Explicación sencilla |
| --- | --- |
| Componente | Pieza reutilizable de la página, como la barra de navegación o una alerta. |
| Ruta | Dirección que muestra una vista; por ejemplo, `/vehiculos`. |
| Estado (`state`) | Datos temporales que React mantiene para mostrar lo que ocurre ahora: formulario, lista, carga o error. |
| `useState` | Herramienta de React para guardar estado y volver a dibujar la pantalla cuando cambia. |
| `useEffect` | Herramienta para iniciar una tarea al aparecer una vista; aquí se usa para pedir datos al servidor. |
| Endpoint | Dirección concreta de la API, como `/api/v1/vehiculos`. |
| JSON | Formato de texto estructurado que frontend y backend usan para enviarse datos. |
| `GET` / `POST` / `DELETE` | Métodos HTTP: consultar, crear y eliminar. El proyecto también dispone de un método genérico `PUT` en el servicio. |
| HTTP 400 | Respuesta del servidor que indica que rechazó la solicitud, por ejemplo por una regla de negocio o un dato inválido. |
| Relación | Enlace entre dos registros; por ejemplo, un vehículo pertenece a una sucursal. |
| `payload` | El objeto JSON que el frontend manda al backend al crear un registro. |
| Prueba simulada (`mock`) | Prueba que sustituye la API real por respuestas preparadas para comprobar la interfaz sin depender del backend. |

## 3. Mapa del proyecto

| Archivo o carpeta | Para qué sirve |
| --- | --- |
| `index.html` | Página HTML inicial. Contiene el elemento `root` donde React monta la aplicación. |
| `src/main.jsx` | Punto de entrada: carga Bootstrap y muestra el componente principal. |
| `src/App.jsx` | Define las rutas y reúne navegación y vistas. |
| `src/api/axiosConfig.js` | Crea el cliente Axios común y convierte errores HTTP en mensajes legibles. |
| `src/api/entidadService.js` | Reúne las operaciones HTTP para sucursales, clientes/conductores, vehículos y arriendos. |
| `src/components/NavbarApp.jsx` | Menú que permite ir a Inicio y a los cuatro módulos. |
| `src/components/AlertaError.jsx` | Alerta roja reutilizable para mostrar un error y cerrarlo. |
| `src/pages/InicioPage.jsx` | Portada con accesos a los módulos. |
| `src/pages/CrudEntidadPage.jsx` | Mantenedor de sucursales: listar, crear y eliminar. |
| `src/pages/ConductoresPage.jsx` | Mantenedor de conductores: listar, registrar y eliminar. |
| `src/pages/VehiculosPage.jsx` | Lista la flota y registra vehículos relacionados con una sucursal. |
| `src/pages/ArriendosPage.jsx` | Lista y crea contratos de arriendo, y refresca los datos después de crearlos. |
| `src/tests/` | Pruebas automatizadas de las páginas y del cliente Axios. |
| `vite.config.js` | Configura Vite, el reenvío de solicitudes al backend y el entorno de pruebas. |
| `.env.example` | Ejemplo de configuración de la URL de API y del backend local. |
| `package.json` | Declara dependencias y comandos como `npm run dev`, `npm run build` y `npm test`. |
| `README.md` | Información general y pasos iniciales del proyecto. Completa allí los nombres del equipo. |

### Archivos que no forman parte del recorrido activo

`src/App.css`, `src/index.css` y `src/assets/` parecen provenir de la plantilla inicial de Vite. En el punto de entrada actual solo se importa el CSS de Bootstrap; esos CSS de plantilla no se importan desde `main.jsx` ni desde `App.jsx`. `confi2.js` está vacío. No los presentes como piezas que implementan los flujos funcionales.

## 4. Cómo arranca la aplicación

1. El navegador abre `index.html` y encuentra `<div id="root"></div>`.
2. `src/main.jsx` inicia React y muestra `<App />` dentro de ese elemento.
3. `src/App.jsx` configura el enrutador con `BrowserRouter` y define las cinco direcciones: Inicio, Sucursales, Conductores, Vehículos y Arriendos.
4. `NavbarApp` ofrece enlaces a esas direcciones. React Router cambia el contenido sin recargar la página completa.
5. Cada pantalla pide al servicio los datos que necesita, los guarda en estado con `useState` y muestra formularios, tablas, indicadores de carga o alertas.

Las rutas de la aplicación son:

| Ruta del navegador | Vista |
| --- | --- |
| `/` | Inicio |
| `/sucursales` | Sucursales |
| `/conductores` | Conductores |
| `/vehiculos` | Vehículos |
| `/arriendos` | Arriendos |

## 5. Qué ocurre cuando alguien usa un formulario

El recorrido general es el siguiente:

1. La persona escribe o elige información en la pantalla.
2. React guarda esos valores en el estado del formulario.
3. Al enviar, la página comprueba los datos que le corresponde validar.
4. La página llama al servicio de `src/api/entidadService.js`.
5. El servicio usa el cliente Axios de `src/api/axiosConfig.js` para enviar una solicitud HTTP con JSON.
6. Vite reenvía `/api` al servidor configurado (por defecto, `http://localhost:8082`). El backend responde.
7. Si la operación resulta, la pantalla muestra los datos devueltos o vuelve a consultar la lista. Si falla, la alerta muestra el mensaje.

En palabras sencillas: **la página recoge los datos; el servicio los envía; el backend toma la decisión; y React refleja el resultado**.

## 6. API, Axios y configuración

`axiosConfig.js` crea una instancia común de Axios. La URL base predeterminada es `/api/v1`, y todas las solicitudes incluyen `Content-Type: application/json`. En desarrollo, `vite.config.js` reenvía las solicitudes que empiezan por `/api` al backend del puerto `8082`. Así se centraliza la comunicación y no se repite la configuración en cada pantalla.

El interceptor de respuestas de Axios deja pasar las respuestas correctas. Cuando hay error, busca el mensaje del backend (incluyendo errores por campo en `detalles`), conserva el código HTTP y genera un mensaje que las páginas pueden mostrar. Si no hay respuesta del servidor, informa que hubo un problema de conexión.

La configuración de ejemplo está en `.env.example`:

- `VITE_API_BASE_URL=/api/v1`: prefijo de los endpoints.
- `VITE_API_PROXY_TARGET=http://localhost:8082`: dirección del backend local al que Vite reenvía las solicitudes.

`entidadService.js` ofrece un servicio CRUD genérico con métodos para listar, buscar por identificador, crear, actualizar y eliminar. En las pantallas actuales, los flujos visibles usan principalmente listar, crear y eliminar; no hay una pantalla de edición. Las rutas que consume la interfaz son:

| Caso de uso | Endpoint | Acciones de la interfaz |
| --- | --- | --- |
| CU-01 Sucursales | `/api/v1/sucursales` | `GET` listar, `POST` crear y `DELETE /{id}` eliminar. |
| CU-02 Conductores | `/api/v1/clientes` | `GET` listar, `POST` registrar y `DELETE /{id}` eliminar. |
| CU-03 Vehículos | `/api/v1/vehiculos` | `GET` listar y `POST` crear. También consulta sucursales para el formulario. |
| CU-04 Arriendos | `/api/v1/arriendos` | `GET` listar y `POST` crear. También consulta conductores y vehículos. |

## 7. Los cuatro procesos de negocio

### CU-01: sucursales

`CrudEntidadPage.jsx` muestra una tabla y un formulario con nombre, ciudad, dirección y teléfono. Al entrar, `useEffect` pide la lista. Al guardar, recorta espacios, comprueba que los campos no estén vacíos, envía un `POST` y vuelve a pedir la lista para que la tabla quede sincronizada. Al eliminar, envía `DELETE` y vuelve a cargar los datos. Mientras espera, bloquea el formulario y muestra un indicador de carga; si algo falla, muestra una alerta.

### CU-02: conductores

`ConductoresPage.jsx` usa el endpoint `/clientes` del backend y presenta esos registros como conductores. Solicita nombre completo, licencia, correo y teléfono; comprueba campos obligatorios y el formato del correo, y recorta espacios antes de enviar. Cuando el servidor devuelve un conductor nuevo, lo agrega a la lista visible; al eliminar, lo quita de la lista después de que el servidor confirma la operación. También diferencia un error al cargar la lista de uno al guardar o eliminar.

### CU-03: vehículos y relación con sucursal

`VehiculosPage.jsx` consulta en paralelo la lista de vehículos y la de sucursales. La persona elige la sucursal desde un menú desplegable; el formulario convierte el identificador de texto a número y envía la relación como un objeto:

```js
{
  patente: 'AB-CD-12',
  estado: 'DISPONIBLE',
  sucursal: { id: 4 }
}
```

La forma importante es `sucursal: { id: 4 }`: el backend espera la relación como un objeto con identificador, no como un campo plano `sucursalId`. Al crear, la pantalla vuelve a consultar los datos y muestra patente, marca, modelo, año, tarifa, estado y sucursal.

### CU-04: arriendos y regla transaccional

`ArriendosPage.jsx` carga contratos, conductores y vehículos. El formulario solo presenta vehículos cuyo estado es `DISPONIBLE`. Al crear el contrato, envía los identificadores de conductor y vehículo como relaciones anidadas, más la cantidad de días y, si fueron ingresadas, las fechas:

```js
{
  diasArriendo: 3,
  cliente: { id: 7 },
  vehiculo: { id: 8 },
  fechaInicio: '2026-12-10',
  fechaFin: '2026-12-13'
}
```

La regla transaccional la ejecuta el **backend**, no el formulario React: si acepta el arriendo, cambia el vehículo a `ARRENDADO` y calcula el total según los días y la tarifa diaria. El frontend vuelve a consultar contratos, conductores y vehículos, por lo que la interfaz refleja el cambio de estado y deja de ofrecer ese vehículo. La interfaz también evita enviar fechas si la devolución es anterior al retiro.

Si el vehículo ya no está disponible cuando llega la solicitud, el servidor puede responder `HTTP 400`. Axios transforma la respuesta en un error legible y `AlertaError.jsx` lo presenta. Esto es importante: ocultar vehículos ocupados ayuda, pero **el backend vuelve a comprobar la regla** porque el estado podría cambiar después de cargar la lista.

## 8. Cómo están hechas las pruebas

El proyecto utiliza Vitest para ejecutar pruebas, Testing Library para montar las pantallas en un DOM simulado y `user-event` para imitar clics, escritura y selección de opciones. `vite.config.js` configura `jsdom` como navegador simulado; `src/tests/setup.js` carga los matchers de `jest-dom`.

`vi.mock()` sustituye el servicio HTTP por funciones falsas controladas por cada prueba. Así se puede comprobar que la pantalla arma el JSON correcto, muestra los datos y presenta errores sin necesitar un backend encendido. Las pruebas verifican la interfaz y el comportamiento del frontend; **no prueban por sí solas el código interno de Spring Boot**.

Hay siete archivos de prueba en `src/tests/`:

- `CrudEntidadPage.test.jsx` y `CrudEntidadPageTest.test.jsx`: sucursales, formularios, lista, eliminación y validaciones.
- `ConductoresPage.test.jsx` y `ConductoresPageTest.test.jsx`: listado, registro, validaciones y limpieza de espacios.
- `VehiculosPage.test.jsx`: lista, estado, sucursal anidada y error de creación.
- `ArriendosPage.test.jsx`: contrato, relaciones anidadas, actualización tras guardar, error HTTP 400 y validación de fechas.
- `axiosConfig.test.js`: conversión de respuestas HTTP 400 en mensajes legibles.

El comando `npm test` ejecuta `vitest run` y procesa los archivos de prueba del proyecto. En esta sesión, `npm.cmd test` terminó con **7 archivos y 27 pruebas aprobadas**. Vuelvan a ejecutarlo si cambian el código o las dependencias, y durante el video informen el resultado que aparezca en esa ejecución.

## 9. Preparación y checklist

### Antes de iniciar la grabación

- [ ] Completar los nombres de los integrantes en `README.md` (no inventar nombres).
- [x] Se confirmó que el backend AndesDrive responde en el puerto `8082`: sucursales (2), conductores (1), vehículos (2) y arriendos (1). Compruébenlo nuevamente antes de grabar.
- [ ] Abrir una terminal en la carpeta `ExamenTrans`.
- [ ] Instalar las dependencias con `npm.cmd ci` si no están instaladas.
- [x] Ejecutar `npm.cmd test`: resultado comprobado en esta sesión, **27/27 pruebas aprobadas**. Repítanlo durante la grabación para mostrar la evidencia que exige la pauta.
- [ ] Iniciar el frontend con `npm.cmd run dev` y abrir la dirección local que indique Vite (habitualmente `http://localhost:5173`).
- [ ] Comprobar sucursales, conductores y al menos un vehículo disponible en el backend.
- [ ] Preparar un arriendo válido para mostrar que aparece el contrato y el vehículo pasa a `ARRENDADO`.
- [ ] Preparar la demostración obligatoria del error: abran Arriendos en **dos pestañas** antes de crear el contrato; seleccionen en ambas el mismo conductor y vehículo disponible. Guarden primero en una pestaña y, sin actualizar la otra, envíen la selección desactualizada. Muestren la respuesta HTTP 400 real y la alerta; no presenten un `mock` como si fuera el servidor.
- [ ] Tener abiertos el editor, la aplicación y la terminal, listos para compartir pantalla.
- [ ] Revisar que cada integrante participe con cámara o voz identificable, que el micrófono se escuche, que se vea el texto y que el enlace del video quede accesible para quien evalúa.

### Evidencia del código revisado

- [x] `App.jsx` define la portada y las cuatro rutas de los módulos.
- [x] `NavbarApp.jsx` enlaza los módulos sin navegación tradicional entre páginas.
- [x] Hay servicios Axios centralizados y configuración de proxy local para el backend AndesDrive.
- [x] Están implementadas las pantallas de sucursales, conductores, vehículos y arriendos.
- [x] Los formularios de vehículo y arriendo envían relaciones con objetos anidados que contienen `id`.
- [x] Existe manejo de carga y errores, incluido el mensaje para respuestas HTTP 400.
- [x] Existen siete archivos de prueba que cubren los casos de uso y Axios.
- [x] Pruebas ejecutadas: **7 archivos, 27 pruebas aprobadas**.
- [x] API real consultada: los cuatro módulos respondieron con registros iniciales.
- [ ] Demostrar en la aplicación un arriendo válido con cambio a `ARRENDADO` y provocar en vivo el rechazo HTTP 400 del vehículo ocupado.

### Entrega

- [ ] Crear el ZIP del proyecto frontend sin incluir `node_modules`.
- [ ] Revisar que el ZIP incluya el código y `README.md` con los nombres del equipo.
- [ ] Subir el código en la plataforma dentro del plazo indicado por la evaluación.
- [ ] Subir el enlace del video y comprobarlo en una ventana privada o con otra cuenta, para confirmar que tiene permisos de visualización.

## 10. Guion para la exposición en equipo (aprox. 7–8 minutos)

La pauta exige un video de 6 a 10 minutos, pantalla compartida y participación de **todos** los integrantes mediante cámara y/o voz identificable en su sección. Reemplacen `[Integrante N]` y `[nombres]` por los nombres reales; cada persona debe presentarse al tomar la palabra. El texto es una guía para hablar con naturalidad, no hace falta leerlo literalmente.

**Reparto sugerido:** con 4 integrantes, Integrante 1 hace la presentación y el Hito 1; Integrante 2, Hitos 2 y 5; Integrante 3, Hito 3; Integrante 4, Hito 4. Si son 3, Integrante 1 hace la presentación y el Hito 1; Integrante 2, Hitos 2 y 3; Integrante 3, Hitos 4 y 5. Ajusten el reparto si lo necesitan, pero todos deben hablar o aparecer identificablemente.

### 00:00–00:30 — Presentación

**Habla:** Integrante 1. **Mostrar:** pantalla inicial de la aplicación; presentar brevemente a quienes participan.

> “Hola, somos el equipo [nombre del equipo] y estamos integrados por [nombres]. Yo soy [Integrante 1] y presentaré el proyecto AndesDrive: una aplicación web para administrar sucursales, conductores, vehículos y contratos de arriendo. El frontend está desarrollado con React y se comunica con una API de Spring Boot. Como equipo explicaremos la arquitectura, el consumo de la API, la regla de negocio del arriendo, el manejo de errores y las pruebas.”

### 00:30–01:35 — Hito 1: arquitectura SPA y navegación

**Habla:** Integrante 1. **Mostrar:** menú, navegar por los módulos y luego `src/App.jsx`, `src/components/` y `src/pages/`.

> “Esto es una SPA, o aplicación de una sola página: al cambiar de módulo no se vuelve a cargar todo el sitio. En `App.jsx` definimos las rutas de Inicio, Sucursales, Conductores, Vehículos y Arriendos. `NavbarApp` muestra los enlaces y React Router cambia la vista. En `pages` está el contenido de cada pantalla y en `components` hay piezas compartidas, como la navegación y la alerta.
>
> En las pantallas usamos `useState` para mantener los datos, el formulario, la carga y los errores. `useEffect` inicia la consulta cuando aparece una vista. Cuando recibimos nuevos datos, React vuelve a dibujar la pantalla.”

### 01:35–02:45 — Hito 2: Axios y API REST

**Habla:** Integrante 2. **Mostrar:** `src/api/axiosConfig.js`, `src/api/entidadService.js` y el formulario de vehículo.

> “Soy [Integrante 2] y explicaré la comunicación con la API. `axiosConfig.js` configura una instancia común de Axios y convierte los errores del servidor en mensajes legibles. `entidadService.js` reúne las solicitudes para sucursales, clientes, vehículos y arriendos. Durante el desarrollo, Vite reenvía las solicitudes `/api` al backend del puerto 8082.
>
> Para registrar usamos `POST` con un objeto JSON; para consultar, `GET`; y para eliminar sucursales o conductores, `DELETE`. En el vehículo enviamos la sucursal como `sucursal: { id: ... }`, no como un número suelto, porque así se representa la relación que espera el backend. La respuesta se guarda en el estado de React y se muestra en la tabla.
>
> “El servicio genérico también tiene una operación `PUT` para actualizar, aunque estas pantallas no ofrecen edición. Los cuatro casos de uso de AndesDrive no requieren `PATCH`, así que no diremos que esa operación está implementada.”

### 02:45–04:05 — Hito 3: transacción de arriendo

**Habla:** Integrante 3 (si son 3 personas, Integrante 2). **Mostrar:** módulo Arriendos; preparar dos pestañas con el mismo conductor y vehículo disponible; crear el contrato en la primera y mostrar el cambio de estado, dejando la segunda sin actualizar.

> “Soy [nombre del expositor] y mostraré el caso de uso de arriendos. La pantalla consulta contratos, conductores y vehículos, y solo ofrece los vehículos que aparecen disponibles. Seleccionamos un conductor, un vehículo y los días; el payload incluye las relaciones `cliente` y `vehiculo` como objetos con su `id`.
>
> La regla transaccional se ejecuta en el backend: al aceptar el contrato, cambia el vehículo a `ARRENDADO` y calcula el monto según la tarifa diaria y los días. Después el frontend vuelve a consultar los datos; por eso vemos el contrato y el nuevo estado en pantalla. Dejamos la segunda pestaña con la selección antigua para usarla en el Hito 4. El frontend presenta el resultado, pero no sustituye la regla del servidor.”

### 04:05–05:10 — Hito 4: manejo de HTTP 400

**Habla:** Integrante 4 (si son 3 personas, Integrante 3). **Mostrar:** alerta HTTP 400 real en la segunda pestaña; ambas pestañas deben estar preparadas desde antes del Hito 3 para conservar la selección desactualizada.

> “Soy [nombre del expositor] y mostraré qué ocurre cuando cambia la disponibilidad. Abrimos dos pestañas con el mismo vehículo disponible. Primero confirmamos el arriendo en una; luego enviamos la selección antigua desde la otra. El backend detecta que el vehículo ya está ocupado y responde HTTP 400. Axios recibe esa respuesta y la interfaz muestra el mensaje en una alerta, en vez de fallar silenciosamente.
>
> La pauta pide provocar este error en la aplicación: vamos a mostrar la respuesta real del backend y no presentaremos una respuesta simulada como si fuera una operación real.”

### 05:10–06:25 — Hito 5: Vitest

**Habla:** Integrante 2 (si son 3 personas, Integrante 3). **Mostrar:** terminal en `ExamenTrans`; ejecutar `npm.cmd test`; mientras corre, enseñar `src/tests/ArriendosPage.test.jsx`.

> “Soy [nombre del expositor] y mostraré las pruebas. En `src/tests` usamos Vitest, Testing Library y `user-event` para probar las pantallas. `vi.mock()` reemplaza los servicios de red por respuestas preparadas: así verificamos qué datos envían los formularios y qué muestra la interfaz sin depender del servidor real.
>
> Ahora ejecutamos `npm.cmd test`. En esta ejecución obtuvimos [leer el resultado que aparece en pantalla]. Las pruebas cubren los cuatro módulos y el cliente Axios; comprueban el frontend, no el código interno de Spring Boot.”

### 06:25–06:55 — Cierre

**Habla:** Integrante 1, con el equipo visible o participando en audio. **Mostrar:** aplicación o resultado real de Vitest.

> “Como equipo, construimos una SPA con cuatro módulos de gestión. React presenta la información, Axios conecta con la API, el backend aplica las reglas de negocio y Vitest verifica los flujos del frontend. Gracias por ver nuestra presentación.”

## 11. Respuestas breves por si hacen preguntas

- **¿Dónde se guardan los datos?** En el backend y su base de datos; este repositorio contiene el frontend.
- **¿React cambia el estado del vehículo por sí mismo?** No. El backend aplica la regla al aceptar el arriendo; el frontend vuelve a consultar y muestra el nuevo estado.
- **¿Por qué enviar `{ id: ... }` en vez de `sucursalId`?** Porque el backend espera la relación como un objeto asociado con su identificador.
- **¿Qué significa HTTP 400 aquí?** El servidor recibió la solicitud, pero la rechazó, por ejemplo porque el vehículo ya no está disponible.
- **¿Qué comprueba `vi.mock()`?** Permite probar cómo responde la interfaz a resultados preparados del servicio; no reemplaza una prueba del backend real.
- **¿Se puede editar un registro desde estas pantallas?** El servicio genérico ofrece una operación `PUT`, pero las vistas actuales no presentan una función de edición.
- **¿Se pueden cancelar arriendos desde la interfaz?** No se encontró una acción de cancelación en la página de arriendos; el flujo implementado allí es listar y crear.