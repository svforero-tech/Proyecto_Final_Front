# Frontend — Gestión de incapacidades

Aplicación web para gestionar empleados, incapacidades y seguimientos. Está construida con **HTML5, CSS3 y JavaScript Vanilla**; no utiliza Angular, React, Vue ni jQuery.

## Requisitos

- Un navegador moderno con soporte para módulos ES.
- El backend de Gestión de incapacidades iniciado en los puertos `8001` a `8004`.
- Un servidor HTTP local. No abrir el proyecto con `file://`, porque los archivos JavaScript utilizan `type="module"`.

## Estructura

```text
frontend-incapacidades/
├── index.html                 # Redirige a html/login.html
├── html/
│   ├── login.html             # Inicio de sesión
│   ├── dashboard.html         # Resumen general
│   ├── empleados.html         # Registro y listado de empleados
│   ├── incapacidades.html     # Registro y listado de incapacidades
│   └── seguimiento.html       # Registro e historial de seguimientos
├── css/
│   ├── styles.css             # Estilos generales y diseño responsive
│   ├── forms.css              # Formularios y botones auxiliares
│   ├── msg.css                # Avisos emergentes superiores
│   └── modals.css              # Modales
└── js/
    ├── auth.js                # Login y validación de sesión
    ├── dashboard.js            # Indicadores y últimas incapacidades
    ├── empleados.js            # Operaciones de empleados
    ├── incapacidades.js        # Operaciones de incapacidades
    ├── seguimiento.js          # Operaciones de seguimiento
    ├── logout.js               # Cierre de sesión del menú
    ├── components/             # Componentes visuales reutilizables
    └── services/                # Comunicación con el backend
```

## Ejecutar el backend

Antes de abrir el frontend, inicia los cuatro microservicios del backend:

| Servicio | URL base |
|---|---|
| Autenticación | `http://127.0.0.1:8001/api/auth` |
| Empleados | `http://127.0.0.1:8002/api/empleados` |
| Incapacidades | `http://127.0.0.1:8003/api/incapacidades` |
| Seguimiento | `http://127.0.0.1:8004/api/seguimientos` |

La documentación completa de esos servicios se encuentra en el README y en `endpoints.http` del proyecto backend.

## Servir el frontend

Desde la carpeta que contiene `frontend-incapacidades`, ejecuta:

php -S 127.0.0.1:8080

Después abre:

```text
http://127.0.0.1:8080/
```

La página inicial redirige automáticamente a `html/login.html`.

## Flujo de autenticación

1. El usuario introduce `usuario` o correo y `contrasena`.
2. `auth.js` envía las credenciales a `POST http://127.0.0.1:8001/api/auth/login`.
3. El token se guarda en `localStorage` con la clave `auth_token`.
4. El usuario recibido se guarda con la clave `usuario`.
5. El frontend redirige al dashboard y muestra el aviso `¡Bienvenido!` una vez.
6. Las vistas protegidas comprueban que exista una sesión antes de cargar.
7. Cerrar sesión revoca el token en el backend y limpia el almacenamiento local.

### Datos almacenados en el navegador

| Clave | Uso |
|---|---|
| `auth_token` | Token Bearer de autenticación |
| `usuario` | Datos básicos del usuario autenticado |
| `welcome_message` | Aviso temporal de bienvenida después del login |

Para limpiar una sesión durante pruebas, abre la consola del navegador y ejecuta:

```js
localStorage.clear();
sessionStorage.clear();
```

## Vistas disponibles

### Login — `html/login.html`

- Inicio de sesión con usuario/correo y contraseña.
- Validación de campos obligatorios.
- Avisos emergentes de éxito y error.
- Redirección automática al dashboard después de autenticarse.

### Resumen — `html/dashboard.html`

- Conteo de empleados.
- Conteo de incapacidades.
- Conteo de seguimientos.
- Tabla de las últimas incapacidades.
- Accesos rápidos a cada módulo.

### Empleados — `html/empleados.html`

- Crear empleados.
- Editar empleados.
- Filtrar por documento, área y estado.
- Cambiar estado activo/inactivo.
- Listar registros y acciones disponibles.

### Incapacidades — `html/incapacidades.html`

- Crear y editar incapacidades.
- Filtrar por empleado, fecha, estado y tipo.
- Cambiar estado.
- Finalizar incapacidades.
- Mostrar periodo, días calculados, entidad médica y acciones.

### Seguimiento — `html/seguimiento.html`

- Registrar un seguimiento.
- Filtrar por incapacidad y estado.
- Consultar historial por incapacidad.
- Mostrar comentario, fecha, estado y responsable.

## Diseño visual

La interfaz utiliza la paleta definida para el proyecto:

- `#651926`
- `#0F0406`
- `#95929C`
- `#E2DDE3`
- `#462831`

Características principales:

- Fondo claro con paneles oscuros.
- Botones con texto claro y contraste accesible.
- Navegación superior con transiciones.
- Paneles responsivos.
- Avisos emergentes independientes en la parte superior.
- Aviso de bienvenida animado después del login.
- Listados e historiales con texto claro sobre fondos oscuros.

## Avisos emergentes

Los mensajes se generan mediante `mostrarMensaje()` en `js/components/ui_components.js`.

Los avisos:

- Se insertan en un contenedor independiente `toast-region` dentro de `body`.
- No ocupan espacio en los paneles ni alteran el layout.
- Aparecen desde la parte superior hacia abajo.
- Permanecen visibles aproximadamente 3.6 segundos.
- Desaparecen hacia arriba.
- Respetan `prefers-reduced-motion` para usuarios que reducen las animaciones.

## Comunicación con el backend

Los servicios JavaScript se encuentran en `js/services/`:

- `auth_service.js`: login, validación y logout.
- `empleados_service.js`: listado, creación, edición y estado.
- `incapacidades_service.js`: listado, creación, edición, estado y finalización.
- `seguimiento_service.js`: listado, historial y creación.

Las solicitudes protegidas envían:

```http
Authorization: Bearer <token>
```

Las solicitudes JSON envían adicionalmente:

```http
Content-Type: application/json
```

El frontend no calcula `dias_incapacidad`; ese valor debe ser calculado por el backend a partir de las fechas.

## Pruebas manuales recomendadas

1. Iniciar los cuatro microservicios del backend.
2. Servir el frontend mediante HTTP.
3. Abrir el login e iniciar sesión con un usuario válido.
4. Confirmar que aparece `¡Bienvenido!` en el dashboard.
5. Confirmar que el menú navega entre las cuatro vistas.
6. Crear y editar un empleado.
7. Filtrar empleados por documento, área y estado.
8. Crear y editar una incapacidad.
9. Cambiar el estado y finalizar una incapacidad.
10. Registrar un seguimiento.
11. Filtrar y consultar el historial.
12. Cerrar sesión y confirmar que vuelve al login.
13. Intentar abrir directamente una vista protegida sin token.
14. Verificar que los avisos aparecen arriba sin desplazar el contenido.

## Solución de problemas

### `Failed to fetch`

Comprueba que el microservicio correspondiente esté iniciado, que el puerto sea correcto y que el navegador pueda acceder a `127.0.0.1`.

### La página aparece vacía o los módulos no cargan

No abras el archivo directamente con `file://`. Usa PHP, Python u otro servidor HTTP local.

### El frontend redirige continuamente al login

Limpia el almacenamiento del navegador y vuelve a iniciar sesión:

```js
localStorage.clear();
sessionStorage.clear();
```

### Problemas de CORS

Verifica la configuración CORS de cada microservicio y que el origen desde el que sirves el frontend esté permitido.
