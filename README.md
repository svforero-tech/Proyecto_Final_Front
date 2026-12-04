# Frontend - Gestión de incapacidades

Aplicación HTML5, CSS3 y JavaScript Vanilla. No utiliza Angular, React, Vue ni jQuery.

## Ejecución

1. Iniciar los cuatro microservicios del backend en `127.0.0.1:8001` a `127.0.0.1:8004`.
2. Servir `frontend-incapacidades/` mediante un servidor HTTP local. No abrirlo con `file://`, porque utiliza módulos ES.
3. Abrir `index.html` y acceder con uno de los usuarios cargados en `ms-auth_db`.

## Módulos

- Login, validación y cierre de sesión.
- Dashboard con conteos y últimas incapacidades.
- Gestión de empleados: alta, edición, filtros y cambio de estado.
- Gestión de incapacidades: alta, edición, filtros, estados y finalización.
- Seguimiento: registro e historial por incapacidad.

El token se almacena en `localStorage` con la clave `auth_token`. Los payloads se mantienen alineados con los contratos PHP documentados en el backend.
