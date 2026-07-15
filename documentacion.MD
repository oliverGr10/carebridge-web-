# Documentación de Ingeniería Inversa — Backoffice ICN

**Sistema analizado:** https://backoffice.icn.pe
**Fecha de inicio del análisis:** 06/07/2026
**Metodología:** Análisis pasivo, exploración manual módulo por módulo, sin pruebas destructivas.
**Estado:** Documento vivo — única fuente de verdad del proyecto. Se actualiza de forma incremental: la información previa se conserva siempre; si algo se corrige, se deja constancia del cambio en el Historial de cambios.
**Nota de privacidad:** los nombres, documentos, correos y teléfonos de pacientes/clientes reales observados en el sistema NO se transcriben en este documento; se describen únicamente la estructura de datos y campos.

---

## Historial de cambios

| Versión | Fecha | Cambios |
|---|---|---|
| 1.0 | 06/07/2026 | Creación del documento: arquitectura funcional, mapa de módulos (sitemap), stack tecnológico, Módulo 1 (Autenticación: login/logout) completo, catálogo inicial de bugs (#1, #2) y hallazgos de seguridad (S-01 a S-06). |
| 1.1 | 06/07/2026 | Se agregan Índice e Historial de cambios (formato wiki/Confluence solicitado). Sin cambios de contenido. |
| 1.2 | 06/07/2026 | Se agrega Módulo 2 (Usuarios → Clientes) completo: descripción funcional, reglas de negocio, casos de uso (alta/edición/eliminación/ver órdenes), bugs y hallazgos. Se agrega sección "Modelo de datos" con la entidad Cliente. |
| 1.3 | 06/07/2026 | Se agrega Módulo 3 (Usuarios → Personal) completo: listado, alta/edición, Disponibilidad (Horarios/Jornadas), Planilla (nómina) y Configuraciones (tarifas por jornada y por procedimiento). Reglas de negocio, casos de uso, hallazgos de seguridad sobre datos bancarios. Se agrega la entidad Personal al Modelo de datos y su relación con Orden de Servicio y con el módulo Feriados. |
| 1.4 | 06/07/2026 | Se agrega Módulo 4 (Usuarios → Administradores) completo. **Se confirma con evidencia directa** la hipótesis abierta en el Módulo 1 sobre `module_access`: existe un campo real "Modules" en el formulario de Administrador que asigna permisos por módulo (ver corrección en 4.3 y nueva sección 7.11). Nuevo bug de etiquetado (#5) y hallazgo de seguridad sobre brecha de control de acceso en la sección "Web" (S-13). |
| 1.5 | 06/07/2026 | Se agrega Módulo 5 (Órdenes de Servicio), el núcleo operativo del negocio. Se documenta el ciclo de vida completo del pedido (7 estados), la relación Orden→Citas, las acciones "Cambiar estado" y "Cancelar" (con un hallazgo de posible redundancia/confusión funcional, bug #6), y se deja registrada como pregunta abierta —sin asumir una respuesta— la condición exacta que habilita esas acciones por fila. |
| 1.6 | 06/07/2026 | Se agrega Módulo 6 (Servicios: Categorías/Servicios/Tipos de Servicio). **Corrección:** en la sección 2 (Mapa de módulos), la ruta del submenú "Servicios" figuraba como `/servicios` — se corrige a la ruta real confirmada `/servicios/servicios`. Hallazgo importante: "Tipos de Servicio" vincula cada procedimiento con una lista de Materiales necesarios (bill of materials), conectando este módulo con Materiales y Sustancias. |
| 1.7 | 06/07/2026 | Se agrega Módulo 7 (Sustancias y Materiales). **Corrección/matiz sobre una hipótesis previa:** en el Módulo 6 se planteó que "Materiales Necesarios" podría implicar descuento de inventario; con la evidencia de este módulo (Materiales no tiene campo de stock/cantidad, solo nombre) se actualiza esa hipótesis — ver nota en 10.4. |
| 1.8 | 06/07/2026 | Se agrega Módulo 8 (Reportes → Rol): reporte consolidado de turnos/jornadas de todo el personal en formato calendario, exportable a Excel. Confirma que este reporte se alimenta de los mismos datos vistos en Personal → Disponibilidad → Jornadas (Módulo 3). |
| 1.9 | 06/07/2026 | Se agrega Módulo 9 (Feriados: Jornadas y Servicios). **Hallazgo importante:** existen dos listas de feriados mantenidas independientemente (`/feriados/jornadas` con un solo "Porcentaje", y `/feriados/servicios` con "Porcentaje cliente" y "Porcentaje personal" separados), con nombres y fechas que no coinciden exactamente entre sí — posible riesgo de inconsistencia de datos (bug #7). Esto aporta contexto nuevo a la pregunta abierta sobre los recargos de domingo/feriado del Módulo 6. |
| 1.10 | 06/07/2026 | Se agrega Módulo 10 (Notificaciones), último módulo de la sección "Apps". Se documenta el listado completo de 14 "Tipo" de notificación, el origen dual (Sistema/Web) y el formulario "Crear Notificación". **Hallazgo importante:** el formulario de creación manual solo permite 3 valores de "Tipo" (Clientes, Enfermeras/Técnicos, Todos los usuarios) — los otros 11 valores del filtro (Nueva Orden, Cancelación de orden, Servicio Aprobado, etc.) son generados exclusivamente por el sistema ante eventos del ciclo de vida de la Orden de Servicio, y no se pueden crear manualmente. También se observa que la tabla no tiene columna de "Acciones" (sin editar/eliminar por fila). A partir de esta versión, el siguiente bloque de trabajo es la sección "Web" (Banners, Historias, Nuestros servicios, Testimonios, Formulario de contacto, Términos y condiciones, Configuración), según lo acordado con el usuario. |
| 1.11 | 06/07/2026 | Se agrega Módulo 11 (Sección Web completa: Banners, Historias, Nuestros servicios, Testimonios, Formulario de contacto, Términos y condiciones, Configuración) — **último módulo del sitemap**, con lo cual concluye el recorrido de reingeniería inversa de todas las pantallas confirmadas del backoffice. Nuevo bug de etiquetado (#8, mismo patrón que el Bug #5) en la pantalla de edición de Historias. **Confirmación con evidencia completa** del hallazgo S-13 (Módulo 4): se verificó, recorriendo las 7 pantallas reales, que ninguna requiere un permiso específico del campo "Modules" del Administrador — todas son accesibles con cualquier conjunto de permisos de la sección "Apps". Se agrega también un hallazgo de calidad de datos sobre registros duplicados en Formulario de contacto. |

---

## Índice

1. [Arquitectura funcional (visión general)](#1-arquitectura-funcional-visión-general)
2. [Mapa de módulos (sitemap confirmado por navegación)](#2-mapa-de-módulos-sitemap-confirmado-por-navegación)
3. [Stack tecnológico detectado](#3-stack-tecnológico-detectado-evidencia-técnica)
4. [Módulo 1 — Autenticación (Login / Logout)](#4-módulo-1--autenticación-login--logout)
   - 4.1 Descripción funcional
   - 4.2 Flujo principal observado
   - 4.3 Reglas de negocio identificadas
   - 4.4 Casos de uso
   - 4.5 Bugs detectados
   - 4.6 Hallazgos de seguridad (OWASP)
5. [Módulo 2 — Usuarios → Clientes](#5-módulo-2--usuarios--clientes)
   - 5.1 Descripción funcional
   - 5.2 Pantalla: Listado de Clientes
   - 5.3 Pantalla: Agregar Cliente
   - 5.4 Pantalla: Editar Cliente
   - 5.5 Reglas de negocio identificadas
   - 5.6 Casos de uso
   - 5.7 Bugs y observaciones detectadas
   - 5.8 Hallazgos de seguridad (OWASP)
6. [Módulo 3 — Usuarios → Personal](#6-módulo-3--usuarios--personal)
   - 6.1 Descripción funcional
   - 6.2 Pantalla: Listado de Personal
   - 6.3 Pantalla: Agregar/Editar Personal
   - 6.4 Pantalla: Disponibilidad del Personal
   - 6.5 Pantalla: Planilla del Personal
   - 6.6 Pantalla: Configuraciones del Personal
   - 6.7 Reglas de negocio identificadas
   - 6.8 Casos de uso
   - 6.9 Bugs y observaciones detectadas
   - 6.10 Hallazgos de seguridad (OWASP)
7. [Módulo 4 — Usuarios → Administradores](#7-módulo-4--usuarios--administradores)
   - 7.1 Descripción funcional
   - 7.2 Pantalla: Listado de Administradores
   - 7.3 Pantalla: Agregar/Editar Administrador
   - 7.4 Reglas de negocio identificadas
   - 7.5 Casos de uso
   - 7.6 Bugs y observaciones detectadas
   - 7.7 Hallazgos de seguridad (OWASP)
8. [Módulo 5 — Órdenes de Servicio](#8-módulo-5--órdenes-de-servicio)
   - 8.1 Descripción funcional
   - 8.2 Pantalla: Listado de Órdenes de Servicio
   - 8.3 Pantalla: Ver Orden de Servicio
   - 8.4 Reglas de negocio identificadas
   - 8.5 Casos de uso
   - 8.6 Bugs y observaciones detectadas
   - 8.7 Hallazgos de seguridad (OWASP)
9. [Módulo 6 — Servicios (Categorías / Servicios / Tipos de Servicio)](#9-módulo-6--servicios-categorías--servicios--tipos-de-servicio)
   - 9.1 Descripción funcional
   - 9.2 Pantalla: Categorías de Servicio
   - 9.3 Pantalla: Servicios
   - 9.4 Pantalla: Tipos de Servicio
   - 9.5 Reglas de negocio identificadas
   - 9.6 Casos de uso
   - 9.7 Bugs y observaciones detectadas
   - 9.8 Hallazgos de seguridad (OWASP)
10. [Módulo 7 — Sustancias y Materiales](#10-módulo-7--sustancias-y-materiales)
    - 10.1 Descripción funcional
    - 10.2 Pantalla: Sustancias
    - 10.3 Pantalla: Materiales
    - 10.4 Reglas de negocio identificadas
    - 10.5 Casos de uso
    - 10.6 Bugs y observaciones detectadas
    - 10.7 Hallazgos de seguridad (OWASP)
11. [Módulo 8 — Reportes](#11-módulo-8--reportes)
    - 11.1 Descripción funcional
    - 11.2 Pantalla: Rol
    - 11.3 Reglas de negocio identificadas
    - 11.4 Casos de uso
    - 11.5 Bugs y observaciones detectadas
12. [Módulo 9 — Feriados](#12-módulo-9--feriados)
    - 12.1 Descripción funcional
    - 12.2 Pantalla: Feriados → Jornadas
    - 12.3 Pantalla: Feriados → Servicios
    - 12.4 Reglas de negocio identificadas
    - 12.5 Casos de uso
    - 12.6 Bugs y observaciones detectadas
    - 12.7 Hallazgos de seguridad (OWASP)
13. [Módulo 10 — Notificaciones](#13-módulo-10--notificaciones)
    - 13.1 Descripción funcional
    - 13.2 Pantalla: Listado de Notificaciones
    - 13.3 Pantalla: Crear Notificación
    - 13.4 Reglas de negocio identificadas
    - 13.5 Casos de uso
    - 13.6 Bugs y observaciones detectadas
    - 13.7 Hallazgos de seguridad (OWASP)
14. [Módulo 11 — Sección Web (Gestión de Contenido del Sitio Público)](#14-módulo-11--sección-web-gestión-de-contenido-del-sitio-público)
    - 14.1 Descripción funcional
    - 14.2 Pantalla: Banners
    - 14.3 Pantalla: Historias
    - 14.4 Pantalla: Nuestros servicios (`/empresa`)
    - 14.5 Pantalla: Testimonios
    - 14.6 Pantalla: Formulario de contacto
    - 14.7 Pantalla: Términos y condiciones
    - 14.8 Pantalla: Configuración
    - 14.9 Reglas de negocio identificadas
    - 14.10 Casos de uso
    - 14.11 Bugs y observaciones detectadas
    - 14.12 Hallazgos de seguridad (OWASP)
15. [Modelo de datos (acumulativo)](#15-modelo-de-datos-acumulativo)
16. [Pendiente / Próximos pasos](#pendiente--próximos-pasos)

---

## 1. Arquitectura funcional (visión general)

**¿Qué es el sistema?**
ICN es un backoffice administrativo para una empresa de servicios de salud a domicilio (aparente modelo "home care" / enfermería a domicilio). Gestiona clientes (pacientes), personal (enfermeros/técnicos), catálogo de servicios médicos/de enfermería, órdenes de servicio (el objeto de negocio central), materiales, sustancias (insumos clínicos/medicamentos), feriados/turnos, notificaciones, y contenido del sitio web público (banners, historias, testimonios, contacto).

**¿Cuál es su objetivo?**
Administrar el ciclo completo de un servicio de enfermería a domicilio: alta de clientes, asignación de personal, ejecución del servicio con niveles de complejidad, cobro, y gestión de contenido comercial/web.

**¿Quiénes lo usan? (Hipótesis, a confirmar por roles)**
- Administradores del backoffice (rol "admin", confirmado: usuario admin@icn.pe).
- Personal operativo/comercial (gestión de órdenes, clientes, personal).
- Existe también una app/cliente móvil o web pública separada, ya que el campo "Origen" de clientes y órdenes muestra valores "Web" y "App" — **evidencia:** columna "Origen" en `/usuarios/clientes` y `/ordenes-de-servicio`.

**¿Qué problema resuelve?**
Centraliza la operación de una empresa de servicios de enfermería/salud a domicilio: matching cliente-personal, catálogo de servicios por niveles y precios, trazabilidad de órdenes, y gestión del sitio web institucional.

**Flujo principal (hipótesis, a validar en módulo Órdenes de Servicio):**
Cliente se registra (Web/App) → Cliente o admin crea una Orden de Servicio eligiendo Categoría/Servicio/Tipo de Servicio/Nivel → Se asigna Personal → Se ejecuta el servicio → Se registra estado y total cobrado.

---

## 2. Mapa de módulos (sitemap confirmado por navegación)

Confirmado leyendo el menú lateral (`read_page`) tras autenticación como admin.

### Sección "Apps"
| Módulo | Ruta (frontend) | Submenú |
|---|---|---|
| Usuarios | — | Administradores `/usuarios/admin`, Clientes `/usuarios/clientes`, Personal `/usuarios/personal` |
| Servicios | — | Categorías de Servicio `/servicios/categorias`, Servicios `/servicios/servicios` ⚠ *(corregido en v1.6: se había documentado como `/servicios`)*, Tipos de Servicio `/servicios/tipos` |
| Reportes | — | Rol `/reportes/rol` |
| Sustancias | `/sustancias` | — |
| Materiales | `/materiales` | — |
| Ordenes de Servicios | `/ordenes-de-servicio` | detalle `/ordenes-de-servicio/{id}/ver` |
| Feriados | — | Jornadas `/feriados/jornadas`, Servicios `/feriados/servicios` |
| Notificaciones | `/notificaciones` | — |

### Sección "Web" (gestión de contenido del sitio público)
| Módulo | Ruta |
|---|---|
| Banners | `/banners` |
| Historias | `/historias` |
| Nuestros servicios | `/empresa` *(⚠ inconsistencia: la etiqueta de menú dice "Nuestros servicios" pero la ruta real es `/empresa` — posible resto de una refactorización)* |
| Testimonios | `/testimonios` |
| Formulario de contacto | `/contacto` |
| Términos y condiciones | `/terminos-y-condiciones` |
| Configuración | `/Configuracion` *(⚠ única ruta con mayúscula inicial — inconsistencia de convención de nombres en el routing)* |

**Backend detectado:** API REST independiente en `https://api.icn.pe/backoffice/...` (dominio separado del frontend `backoffice.icn.pe`).

Este mapa se irá enriqueciendo/corrigiendo a medida que se visite cada módulo.

---

## 3. Stack tecnológico detectado (evidencia técnica)

| Elemento | Evidencia | Conclusión |
|---|---|---|
| Frontend | Rutas `/_nuxt/*.js`, `/_nuxt/img/*.png`, `/_nuxt/fonts/*.woff2` | Framework **Nuxt.js (Vue.js)**, compilado/generado estáticamente |
| Módulo de autenticación frontend | Claves en `localStorage`: `auth.strategy`, `auth._token.local`, `auth._refresh_token.local`, `module_access` | Uso del módulo **`@nuxtjs/auth`** (estrategia `local`) con refresh token |
| Almacenamiento de sesión | Token JWT/Bearer en `localStorage` (no cookie httpOnly) | Confirmado por las claves anteriores |
| Backend/API | `https://api.icn.pe/backoffice/...` responde JSON, error `{"code":"HTTP_UNAUTHORIZED","description":"No autorizado"}` en 401 | API REST propia, respuestas en español, formato `{code, description}` consistente |
| Servidor web (frontend) | Header `Server: Apache/2.4.41 (Ubuntu)` | Apache sobre Ubuntu sirviendo build estático de Nuxt |
| Íconos | Material Icons (Google Fonts, `fonts.gstatic.com`) | Uso de Vuetify o Material Design Framework (hipótesis, a confirmar por clases CSS) |
| Permisos | Clave `module_access` en localStorage | Sugiere control de acceso a módulos basado en permisos por rol, gestionado (al menos en parte) en el cliente — ~~hipótesis a verificar~~ **✅ CONFIRMADO en v1.4 (Módulo 4 — Usuarios → Administradores):** existe un campo real "Modules" (multi-select) en el formulario de cada Administrador que asigna explícitamente qué módulos puede ver/usar. `module_access` en `localStorage` corresponde a esta asignación. **Sigue pendiente:** confirmar si el backend también valida esto en cada request de la API, o si únicamente el frontend oculta el menú (ver S-13 para una brecha relacionada: la sección "Web" no está cubierta por este sistema de permisos) |

---

## 4. Módulo 1 — Autenticación (Login / Logout)

### 4.1 Descripción funcional

| Campo | Detalle |
|---|---|
| Nombre | Autenticación (Login/Logout) |
| Objetivo | Validar identidad del usuario administrador/staff y otorgar sesión (token) para operar el backoffice |
| Pantalla | `https://backoffice.icn.pe/login` |
| Información que maneja | Correo electrónico, contraseña |
| Acciones permitidas | Iniciar sesión, recuperar contraseña ("Olvidé mi contraseña"), cerrar sesión (Logout, visible en menú de usuario arriba a la derecha) |
| Datos de entrada | `email`, `password` |
| Datos de salida | Token de sesión (JWT, guardado en `localStorage` como `auth._token.local`) + refresh token + lista de permisos (`module_access`) |
| Dependencias | API `api.icn.pe` (endpoint de autenticación no confirmado aún por URL exacta — ver sección API) |

### 4.2 Flujo principal observado

1. Usuario ingresa a `/login`.
2. Completa correo y contraseña.
3. Presiona "Login".
4. Sistema valida contra la API.
5. Si es válido: guarda token en localStorage y redirige al primer módulo accesible (en las pruebas, `/usuarios/clientes`).
6. Si es inválido: **(ver Bug #1)**.

### 4.3 Reglas de negocio identificadas

| Regla | Evidencia | Pantalla | Acción realizada | Resultado observado |
|---|---|---|---|---|
| El login requiere correo + contraseña; ambos campos son obligatorios visualmente (no hay botón de "invitado" ni SSO) | Formulario de login solo tiene 2 campos + botón | `/login` | Observación visual | Solo un método de autenticación: local (usuario/contraseña) |
| Tras autenticar, el sistema redirige al primer módulo permitido según el rol, no a un "home" fijo | Login con admin redirigió a `/usuarios/clientes` (no a un dashboard) | `/login` → post-login | Login exitoso con admin@icn.pe | No existe pantalla de "dashboard/inicio"; aterriza directo en el primer ítem del menú |
| El control de acceso a módulos se apoya (al menos parcialmente) en datos guardados en el cliente | Clave `module_access` en `localStorage` tras login | N/A | Inspección de `localStorage` (solo nombres de claves, no valores) | Hipótesis original: falta confirmar si el backend re-valida cada request o solo el frontend oculta opciones de menú. **Actualización v1.4:** confirmado que existe un mecanismo real de permisos por módulo, configurable por administrador (ver Módulo 4, sección 7.4). Sigue pendiente confirmar la validación en backend. |

### 4.4 Casos de uso

**CU-01: Iniciar sesión**
- **Actor:** Usuario administrador/staff con credenciales válidas.
- **Precondiciones:** Cuenta activa en el sistema, no tener sesión iniciada.
- **Flujo principal:** (1) Accede a `/login`. (2) Ingresa correo y contraseña. (3) Presiona "Login". (4) Sistema valida y redirige al primer módulo autorizado.
- **Flujos alternativos:** Credenciales inválidas → ver Bug #1 (no hay mensaje de error visible). "Olvidé mi contraseña" → flujo de recuperación (pendiente de analizar, no ejecutado para no generar efectos secundarios como envío de correos).
- **Resultado esperado:** Sesión iniciada, token almacenado, acceso a los módulos según rol.

**CU-02: Cerrar sesión**
- **Actor:** Usuario autenticado.
- **Precondiciones:** Sesión activa.
- **Flujo principal:** (1) Clic en ícono de perfil (esquina superior derecha). (2) Clic en "Logout". (3) Sistema limpia sesión y redirige a `/login`.
- **Flujos alternativos:** Ninguno detectado.
- **Resultado esperado:** Token invalidado/eliminado del cliente, redirección correcta a `/login` (confirmado, sin bugs en este flujo).

### 4.5 Bugs detectados

**Bug #1 — Login con credenciales inválidas no muestra ningún mensaje de error**
- **Cómo reproducirlo:** Ir a `/login`, ingresar `admin@icn.pe` con una contraseña incorrecta, presionar "Login".
- **Resultado esperado:** Un mensaje de error visible (ej. "Credenciales incorrectas") y el botón debe volver a su estado normal.
- **Resultado obtenido:** El botón "Login" queda indefinidamente en estado de "cargando" (animación de gradiente), sin mensaje de error, sin errores en consola, y sin quedar claro para el usuario que el intento falló.
- **Impacto:** Alto para UX (el usuario no sabe si debe esperar, reintentar o si su contraseña es incorrecta). Podría interpretarse como que el sistema está "colgado".
- **Severidad:** Media-Alta.
- **Prioridad sugerida:** Alta (es la primera pantalla que ve cualquier usuario).

**Bug #2 — Redirección post-login rota cuando se accede a `/login/` con slash final**
- **Cómo reproducirlo:** Navegar explícitamente a `https://backoffice.icn.pe/login/` (con slash final), iniciar sesión con credenciales válidas.
- **Resultado esperado:** Redirección a `/usuarios/clientes` (o el primer módulo permitido).
- **Resultado obtenido:** Redirección a `https://backoffice.icn.pe/login/usuarios/clientes` → página 404 "Sorry, page not found". El usuario autenticado queda varado en una página de error tras un login exitoso (el token sí se generó correctamente; es solo un problema de construcción de ruta relativa vs. absoluta en el redirect).
- **Nota de reproducibilidad:** Al reintentar accediendo a `/login` (sin slash final), la redirección funcionó correctamente. Esto confirma que la causa raíz es el manejo del slash final en la lógica de redirección (concatenación de ruta relativa en vez de absoluta).
- **Impacto:** Medio-Alto — depende de cómo los usuarios llegan a `/login` (si algún enlace, favorito o buscador indexa la URL con slash final, todo login exitoso terminará en 404).
- **Severidad:** Media.
- **Prioridad sugerida:** Alta (fácil de corregir: usar ruta absoluta en el redirect, no concatenación).

### 4.6 Hallazgos de seguridad (OWASP) — Módulo Autenticación

| # | Hallazgo | Evidencia | Categoría OWASP | Severidad |
|---|---|---|---|---|
| S-01 | El token de sesión (JWT) se almacena en `localStorage`, no en cookie `httpOnly` | Claves `auth._token.local` / `auth._refresh_token.local` visibles en `localStorage` | A05:2021 (Security Misconfiguration) / riesgo asociado a XSS (si existiera un XSS en cualquier parte de la app, el token sería robable vía JavaScript) | **Alto** (riesgo condicional: requiere que exista un XSS explotable, no probado activamente por alcance "no destructivo") |
| S-02 | No se observó CAPTCHA, límite de intentos ni bloqueo tras intentos fallidos (una sola prueba realizada, no se hizo fuerza bruta) | Un intento fallido no mostró bloqueo ni mensaje de rate-limit | A07:2021 (Identification and Authentication Failures) | **Hipótesis / Bajo-Medio** — no se realizaron múltiples intentos para no generar bloqueos o alertas en el sistema real; falta confirmar si existe rate-limiting en el backend |
| S-03 | El servidor del frontend expone versión de software en el header `Server: Apache/2.4.41 (Ubuntu)` | Header HTTP capturado vía `fetch` | A05:2021 (Security Misconfiguration) — Information Disclosure | **Bajo** |
| S-04 | No se detectaron cabeceras de seguridad estándar (Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, Strict-Transport-Security, Referrer-Policy) en la respuesta del frontend | Headers HTTP capturados: solo `accept-ranges, connection, content-encoding, content-length, content-type, date, etag, keep-alive, last-modified, server, vary` | A05:2021 (Security Misconfiguration) | **Medio** |
| S-05 | El endpoint de API responde con mensajes de error genéricos y no filtra información sensible (`{"code":"HTTP_UNAUTHORIZED","description":"No autorizado"}`) | Respuesta 401 capturada | — (buena práctica, no es un hallazgo negativo) | **Positivo / N/A** |
| S-06 | CORS entre `backoffice.icn.pe` y `api.icn.pe` parece configurado correctamente para el propio dominio (la petición cross-origin se completó sin error de CORS) | `fetch` cross-origin devolvió 401 JSON en vez de error de red | A05:2021 | **Informativo** — falta prueba con origin arbitrario para confirmar si la política es amplia (`*`) o restringida (no se ejecutó por ser prueba activa adicional; ver sección de pendientes) |

**No se realizaron pruebas activas de:** fuerza bruta, inyección SQL, XSS, CSRF, ni manipulación de tokens — fuera del alcance "pasivo y no destructivo" solicitado.

---

## 5. Módulo 2 — Usuarios → Clientes

**Estado: ✅ Analizado — 06/07/2026**

### 5.1 Descripción funcional

| Campo | Detalle |
|---|---|
| Nombre | Usuarios → Clientes |
| Objetivo | Administrar (crear, editar, buscar, eliminar) los clientes/pacientes que solicitan servicios de enfermería a domicilio, y acceder rápidamente a sus órdenes de servicio |
| Pantallas | Listado `/usuarios/clientes`, Alta `/usuarios/clientes/crear`, Edición `/usuarios/clientes/{id}/editar` |
| Información que maneja | Datos personales (Persona Natural) o de empresa (Empresa/RUC), documento de identidad, contacto, ubicación geográfica, credenciales de acceso a la app/web del cliente |
| Acciones permitidas | Buscar/filtrar, Añadir cliente, Editar cliente, Ver "Mis Servicios" (órdenes del cliente), Eliminar cliente |
| Datos de entrada | Ver campos de formulario en 5.3 y 5.4 |
| Datos de salida | Listado paginado de clientes; al crear/editar, un registro de cliente persistido |
| Dependencias | API `GET https://api.icn.pe/backoffice/clients?page=N&descending=false` (listado); módulo Ordenes de Servicio (enlace directo desde "Mis Servicios") |

### 5.2 Pantalla: Listado de Clientes (`/usuarios/clientes`)

**Filtros disponibles:**

| Filtro | Tipo | Valores observados |
|---|---|---|
| Tipo | Select | Todos / Empresa / Persona Natural |
| Nombres | Texto libre | — |
| Tipo Documento | Select | Todos / DNI / Pasaporte / RUC |
| Número documento | Texto libre | — |
| Correo electrónico | Texto libre | — |
| Celular | Texto libre | — |
| Fecha de registro | Selector de fecha | — |
| Origen | Select | Todos / App / Web |

**Columnas de la tabla:** Acciones, Tipo, Nombres, Tipo documento, Número documento, Correo electrónico, Celular, Fecha de registro, Origen.

**Acciones por fila (iconos, confirmado por tooltip al pasar el mouse):**
- 🔵 Icono azul (lápiz) = **"Editar"** → navega a `/usuarios/clientes/{id}/editar`.
- 🟠 Icono naranja = **"Mis Servicios"** → navega a `/ordenes-de-servicio?client_id={id}&client_fullname={nombre}` (filtra las órdenes de ese cliente específico).
- 🔴 Icono rojo (papelera) = **"Eliminar"** → acción destructiva; **no se ejecutó** (fuera del alcance de pruebas no destructivas). Pendiente confirmar si presenta un modal de confirmación y si es borrado lógico o físico.

**Paginación:** paginada en bloques (se observaron 103 registros en total, 5 páginas visibles con navegación anterior/siguiente).

### 5.3 Pantalla: Agregar Cliente (`/usuarios/clientes/crear`)

Formulario con selector inicial **"Tipo de cliente"**: `Empresa` (seleccionado por defecto) o `Persona Natural`. Los campos cambian dinámicamente según el tipo:

**Si Tipo de cliente = Empresa:**
RUC*, Razón Social*, Celular*, Teléfono, Correo electrónico*, Contraseña (sin asterisco → opcional), bloque "Representante Legal" (Nombres*, Apellidos*), bloque "Encargado" (Nombre Encargado*, Apellido Encargado*), bloque "Ubicación" (Dirección*, Referencia, Coordenada Geográfica Latitud*, Longitud*, buscador de ubicación con mapa de Google Maps).

**Si Tipo de cliente = Persona Natural:**
Tipo de documento* (DNI / Pasaporte), Número de documento*, Nombres*, Apellidos*, Género* (Masculino/Femenino), Fecha de nacimiento*, Celular*, Teléfono*, Correo electrónico*, Contraseña (sin asterisco → opcional), bloque "Ubicación" (igual que Empresa: Dirección*, Referencia, Latitud*, Longitud*, mapa).

Botones: `GUARDAR` (guarda el registro) y `VOLVER` (regresa al listado sin guardar).

**⚠ Bug detectado:** el widget de Google Maps muestra el error *"This page can't load Google Maps correctly"* y las marcas de agua *"For development purposes only"* sobre todo el mapa (ver Bug #4).

### 5.4 Pantalla: Editar Cliente (`/usuarios/clientes/{id}/editar`)

Mismo formulario que "Agregar Cliente", precargado con los datos existentes del cliente. **Regla de negocio confirmada:** el campo "Tipo de cliente" (Empresa/Persona Natural) se muestra **deshabilitado** en edición — una vez creado el cliente, no se puede cambiar entre Empresa y Persona Natural.

### 5.5 Reglas de negocio identificadas

| Regla | Evidencia | Pantalla | Acción realizada | Resultado observado |
|---|---|---|---|---|
| Un cliente es de tipo "Empresa" o "Persona Natural"; el tipo no se puede modificar tras la creación | Radios "Tipo de cliente" deshabilitados en el formulario de edición | `/usuarios/clientes/{id}/editar` | Abrir edición de un cliente existente | Ambos radios (Empresa/Persona Natural) aparecen deshabilitados, solo el que ya estaba seleccionado se muestra marcado |
| El campo "Contraseña" no es obligatorio al crear/editar un cliente desde el backoffice | El campo no tiene asterisco (*), a diferencia de todos los demás campos obligatorios | `/usuarios/clientes/crear` | Observación visual del formulario | Hipótesis: el cliente probablemente establece su propia contraseña desde la app/web (origen "App"/"Web"), y el admin puede crear el registro sin credencial inicial. Falta confirmar el comportamiento exacto del backend si se deja vacía |
| Un cliente Persona Natural requiere Tipo de Documento entre DNI o Pasaporte; en el filtro de listado además existe "RUC" (aplicable solo a Empresa) | Formulario de creación (Persona Natural: DNI/Pasaporte) vs. filtro de listado (Todos/DNI/Pasaporte/RUC) | `/usuarios/clientes/crear` y `/usuarios/clientes` | Comparación de opciones en ambos formularios | El filtro de listado combina los documentos válidos de ambos tipos de cliente |
| Cada cliente tiene una ubicación geográfica obligatoria (Dirección + Latitud + Longitud) | Campos marcados con asterisco en el formulario | `/usuarios/clientes/crear` | Observación visual | Sugiere que el servicio de enfermería a domicilio depende de geolocalización precisa (probablemente para asignar personal por cercanía) |
| El origen del cliente ("App" o "Web") se registra y es filtrable, pero no se pudo determinar si es editable manualmente por el admin o solo se asigna automáticamente según el canal de registro | Columna/filtro "Origen" con valores fijos App/Web | `/usuarios/clientes` | Observación de datos existentes | **Hipótesis** — no se intentó crear un cliente completo para no insertar datos de prueba en el sistema productivo |

### 5.6 Casos de uso

**CU-03: Buscar/filtrar clientes**
- **Actor:** Usuario administrador.
- **Precondiciones:** Sesión iniciada, acceso al módulo Usuarios.
- **Flujo principal:** (1) Accede a `/usuarios/clientes`. (2) Completa uno o más filtros (Tipo, Nombres, Tipo Documento, Número documento, Correo, Celular, Fecha de registro, Origen). (3) Presiona "Buscar". (4) La tabla se actualiza con los resultados.
- **Flujos alternativos:** "Limpiar" restablece todos los filtros.
- **Resultado esperado:** Listado filtrado y correcto.

**CU-04: Agregar cliente**
- **Actor:** Usuario administrador.
- **Precondiciones:** Sesión iniciada.
- **Flujo principal:** (1) Clic en "+ Añadir Cliente". (2) Selecciona Tipo de cliente. (3) Completa los campos obligatorios. (4) Clic en "Guardar".
- **Flujos alternativos:** "Volver" cancela sin guardar. Campos obligatorios vacíos → validación esperada (no probado a fondo para no crear registros de prueba en producción).
- **Resultado esperado:** Cliente creado y visible en el listado.

**CU-05: Editar cliente**
- **Actor:** Usuario administrador.
- **Precondiciones:** Cliente existente.
- **Flujo principal:** (1) Clic en el ícono "Editar" de la fila. (2) Se precargan los datos. (3) Se modifican campos permitidos. (4) Clic en "Guardar".
- **Flujos alternativos:** El tipo de cliente no puede modificarse (campo bloqueado).
- **Resultado esperado:** Datos del cliente actualizados.

**CU-06: Ver órdenes de un cliente ("Mis Servicios")**
- **Actor:** Usuario administrador.
- **Precondiciones:** Cliente existente.
- **Flujo principal:** (1) Clic en el ícono naranja "Mis Servicios" de la fila. (2) El sistema navega a Órdenes de Servicio, pre-filtrado por `client_id` y `client_fullname` de ese cliente.
- **Resultado esperado:** Lista de órdenes de servicio asociadas a ese cliente únicamente.

**CU-07: Eliminar cliente**
- **Actor:** Usuario administrador.
- **Precondiciones:** Cliente existente.
- **Flujo principal:** (1) Clic en el ícono rojo "Eliminar". (2) *(No ejecutado — acción destructiva fuera de alcance)*.
- **Pendiente de confirmar:** si existe modal de confirmación, si es borrado lógico (soft delete) o físico, y qué ocurre con las órdenes de servicio históricas asociadas a ese cliente.

### 5.7 Bugs y observaciones detectadas

**Bug #3 — Botón "+ AÑADIR CLIENTE" cambia de estilo visual entre cargas de la misma pantalla**
- **Cómo reproducirlo:** Comparar el estilo del botón "+ Añadir Cliente" justo después de iniciar sesión (navegación interna del SPA) vs. tras una recarga completa (hard navigation) de `/usuarios/clientes`.
- **Resultado esperado:** Estilo visual consistente (botón sólido) en ambos casos.
- **Resultado obtenido:** En algunas cargas se ve con relleno sólido celeste; en otras, con borde/estilo "outline". El botón sigue siendo funcional en ambos casos (se pudo hacer clic y navegar a `/usuarios/clientes/crear`).
- **Impacto:** Bajo (cosmético, no bloquea funcionalidad).
- **Severidad:** Baja.
- **Nota:** no se confirmó la causa raíz exacta; podría estar relacionado al mismo patrón de manejo de slash final visto en el Bug #2, o ser un simple estado de hover/focus capturado en el momento de la captura.

**Bug #4 — Google Maps no carga correctamente en los formularios de Cliente**
- **Cómo reproducirlo:** Ir a `/usuarios/clientes/crear` (o editar un cliente), hacer scroll hasta el mapa de ubicación.
- **Resultado esperado:** Mapa funcional de Google Maps para seleccionar la ubicación del cliente.
- **Resultado obtenido:** El mapa carga con la marca de agua "For development purposes only" repetida y un diálogo de error: *"This page can't load Google Maps correctly" / "Do you own this website?"*.
- **Impacto:** Alto — sugiere que la clave de API de Google Maps usada en producción es inválida, no tiene facturación habilitada, o tiene restricciones de dominio/cuota incorrectas. Esto puede impedir seleccionar ubicaciones nuevas con precisión (aunque los campos de Latitud/Longitud se pueden llenar manualmente).
- **Severidad:** Alta (funcionalidad de geolocalización, clave para el negocio de servicios a domicilio, degradada en producción).
- **Prioridad sugerida:** Alta.

**Observación (no es un bug funcional, es un hallazgo de calidad de datos):** en el listado de clientes existe al menos un registro con nombre **"Cliente Prueba"** y correo de tipo prueba, mezclado con datos reales de producción — indicio de falta de un ambiente de *staging* separado o de limpieza de datos de prueba. Adicionalmente, el campo Celular no tiene un formato validado de forma consistente: la mayoría de registros almacenan solo 9 dígitos sin prefijo, pero al menos un registro se guardó con el prefijo internacional (`+51...`), lo que indica ausencia de una máscara/validación uniforme de formato telefónico.

### 5.8 Hallazgos de seguridad (OWASP) — Módulo Clientes

| # | Hallazgo | Evidencia | Categoría OWASP | Severidad |
|---|---|---|---|---|
| S-07 | El listado de clientes expone datos personales completos (nombre, documento, correo, celular, dirección aproximada vía Lat/Long) sin visible enmascaramiento ni control de qué columnas ve cada rol | Observación directa de la tabla `/usuarios/clientes` | A01:2021 (Broken Access Control) / Privacidad de datos de salud-adyacentes | **Hipótesis / Medio** — no se probó con un usuario de rol distinto a "admin"; falta confirmar si otros roles ven el mismo nivel de detalle (variable `module_access`, ver S-Auth) |
| S-08 | El formulario de creación de cliente permite (aparentemente) omitir la contraseña, lo que podría dejar cuentas sin credencial definida o con una lógica de autogeneración no documentada | Campo "Contraseña" sin asterisco de obligatoriedad | A07:2021 (Identification and Authentication Failures) | **Hipótesis / Bajo-Medio** — no se completó un alta real para no crear datos de prueba en producción |
| S-09 | Integración de Google Maps con clave de API en estado de desarrollo/no facturado expuesta en producción | Mensaje de error "For development purposes only" visible en el DOM | A05:2021 (Security Misconfiguration) | **Medio** — no es una vulnerabilidad explotable directamente, pero indica una clave de API mal gestionada entre entornos (riesgo de que la misma clave, si se restringe o generan cuotas, afecte producción; o que la clave de prod esté expuesta sin restricciones de referer) |

---

## 6. Módulo 3 — Usuarios → Personal

**Estado: ✅ Analizado — 06/07/2026**

### 6.1 Descripción funcional

| Campo | Detalle |
|---|---|
| Nombre | Usuarios → Personal |
| Objetivo | Administrar al personal de salud (enfermeras/técnicos) que ejecuta los servicios a domicilio: datos personales, datos bancarios, disponibilidad/turnos, tarifas de pago y nómina (planilla) |
| Pantallas | Listado `/usuarios/personal`, Alta `/usuarios/personal/crear` (hipótesis de ruta, no confirmada explícitamente), Edición `/usuarios/personal/{id}/editar`, Disponibilidad `/usuarios/personal/{id}/disponibilidad`, Planilla `/usuarios/personal/{id}/planilla`, Configuraciones `/usuarios/personal/{id}/configuraciones` |
| Información que maneja | Datos personales, documento de identidad, ubicación, datos bancarios (cuenta sueldo + CCI), datos profesionales (experiencia, estudios, CV), niveles de servicio que puede atender, disponibilidad/turnos, tarifas de pago, nómina mensual |
| Acciones permitidas | Buscar/filtrar, Añadir personal, Editar, Ver "Mis Servicios" (órdenes asignadas), gestionar Disponibilidad, Ver Planilla, Configurar tarifas, Eliminar |
| Dependencias | Módulo Ordenes de Servicio (personal asignado a órdenes), módulo Feriados (afecta cálculo de sobretasa en Planilla), módulo Servicios (Niveles 1/2/3 y Procedimientos) |

### 6.2 Pantalla: Listado de Personal (`/usuarios/personal`)

**Filtros disponibles:**

| Filtro | Tipo | Valores observados |
|---|---|---|
| Profesión | Select | Todos / Enfermera / Técnico |
| Nombres | Texto libre | — |
| Tipo Documento | Select | Todos / DNI / Pasaporte *(hipótesis, no verificado si incluye RUC como en Clientes)* |
| Número documento | Texto libre | — |
| Correo electrónico | Texto libre | — |
| Celular | Texto libre | — |
| Género | Select | Todos / Masculino / Femenino *(hipótesis de valores exactos, coherente con el formulario de edición)* |
| Estado | Select | Todos / Activo / Inactivo |
| Origen | Select | Todos / Web / App *(hipótesis, mismo patrón que Clientes)* |

**Columnas de la tabla:** Acciones, Nombres, Tipo documento, Número documento, Profesión, Correo electrónico, Celular, Género, Estado, Origen.

**Acciones por fila (6 iconos, confirmados por tooltip):**
1. 🔵 **"Editar"** → `/usuarios/personal/{id}/editar`
2. 🟠 **"Mis Servicios"** → filtra Órdenes de Servicio asignadas a este trabajador (mismo patrón que en Clientes)
3. 🟢 **"Disponibilidad"** → `/usuarios/personal/{id}/disponibilidad`
4. 🟣 **"Ver Planilla"** → `/usuarios/personal/{id}/planilla`
5. ⚙️ (gris) **"Configuraciones"** → `/usuarios/personal/{id}/configuraciones`
6. 🔴 **"Eliminar"** → acción destructiva; **no se ejecutó** (fuera de alcance)

### 6.3 Pantalla: Agregar/Editar Personal

Formulario observado en modo edición (`/usuarios/personal/{id}/editar`), con los siguientes bloques:

- **Datos generales:** Profesión* (select: Técnico/Enfermera), Tipo de documento* (DNI/Pasaporte), Número de documento*, Nombres*, Apellidos*, Dirección*, Referencia*, Género* (Masculino/Femenino), Fecha de nacimiento*, Celular*, Correo electrónico*, Contraseña (sin asterisco → opcional, igual que en Clientes).
- **Bloque "Datos Bancarios":** Banco de su cuenta sueldo* (select, ej. "BCP - Banco de crédito"), Número de cuenta sueldo*, Número de cuenta interbancaria de cuenta sueldo* (CCI).
- **Bloque "Datos Profesionales":** Experiencia laboral* (textarea), Estudios* (textarea), Adjuntar CV (carga de archivo, con opción de eliminar/reordenar).
- **Bloque "Niveles":** casillas Nivel 1 / Nivel 2 / Nivel 3 (define qué complejidad de servicio puede atender este trabajador — se relaciona directamente con el campo "Nivel Servicio" visto en Órdenes de Servicio).
- **Casilla "Activo":** controla si el trabajador está habilitado para operar (equivale a la columna/filtro "Estado").
- Botones **GUARDAR** / **VOLVER**.

### 6.4 Pantalla: Disponibilidad del Personal (`/usuarios/personal/{id}/disponibilidad`)

Pantalla con dos calendarios mensuales lado a lado:

- **HORARIOS:** calendario donde (presumiblemente) el propio trabajador o el admin define su disponibilidad general, usando una leyenda de franjas horarias: Mañana (08:00-14:00), Tarde (14:00-20:00), Noche (20:00-08:00), Mañana-Tarde (08:00-20:00), Mañana-Tarde-Noche (08:00-08:00, día completo), Tarde-Noche (14:00-08:00), Noche-Mañana (20:00-14:00), No Disponible (00:00-00:00).
- Casilla: *"Permitir al enfermero/técnico agregar horarios después de la fecha límite"* — regla de negocio de control de plazos para que el propio trabajador declare su disponibilidad.
- **JORNADAS:** calendario que muestra los turnos ya asignados/confirmados (se observaron marcas "MTN" = Mañana-Tarde-Noche en días específicos, no necesariamente semanales fijos).
- Formulario **"Agregar Jornada":** Fecha, Turno (select), **Cliente** (buscador) — confirma que una "Jornada" se asigna a un trabajador para atender a un cliente específico en una fecha/turno determinados.

### 6.5 Pantalla: Planilla del Personal (`/usuarios/personal/{id}/planilla`)

Nómina mensual (selector de mes/año) con:
- Datos del personal: número de documento, banco, número de cuenta sueldo, CCI (mismos datos bancarios sensibles del formulario de edición, mostrados en texto plano).
- Tabla de conceptos con columnas Ingresos/Descuentos: **Jornadas**, **Jornadas días domingos**, **Jornadas días feriados**, **Procedimientos**, **Jornadas Extras**, **Jornadas Descuentos**.
- Totales: **Neto a Pagar**, **Total Ingresos**, **Total Descuentos**.
- Campo "Observaciones".

**Regla de negocio confirmada:** el pago del personal se calcula a partir de las Jornadas trabajadas, con líneas diferenciadas para domingos y feriados (sobretasa), procedimientos realizados, jornadas extra y descuentos — lo cual conecta directamente este módulo con el módulo **Feriados** (que determina qué fechas cuentan como feriado para el cálculo).

### 6.6 Pantalla: Configuraciones del Personal (`/usuarios/personal/{id}/configuraciones`)

Dos pestañas:

- **JORNADAS:** Precio por hora* , Porcentaje de cálculo para días domingos* (%), Costo por jornada* (S/) — tarifas base individuales por trabajador.
- **PROCEDIMIENTOS:** lista de procedimientos de enfermería (Endovenosos: Canalización / Canalización y administración / Administración; Intramusculares: Intramuscular; Colocación de sondas: Sonda Foley / Sonda nasogástrica; hay más procedimientos fuera del viewport visible) cada uno con su propio "Precio por procedimiento" configurable de forma individual por trabajador.

**Regla de negocio confirmada:** cada trabajador tiene tarifas configuradas de forma individual (no hay una tarifa única global visible en esta pantalla), lo que da flexibilidad pero también implica que un error de configuración por trabajador impactaría directamente su planilla.

### 6.7 Reglas de negocio identificadas

| Regla | Evidencia | Pantalla | Acción realizada | Resultado observado |
|---|---|---|---|---|
| El personal se clasifica por Profesión: Enfermera o Técnico | Filtro y columna "Profesión" con esos dos valores | `/usuarios/personal` | Observación | No se observaron otras profesiones (ej. médico) en esta muestra de datos |
| El personal tiene "Niveles" (1/2/3) que determinan qué complejidad de servicio puede atender | Checkboxes "Niveles" en el formulario de edición | `/usuarios/personal/{id}/editar` | Observación | Se relaciona con el campo "Nivel Servicio" visto en Órdenes de Servicio (Nivel 1/2/3) |
| El personal puede desactivarse sin eliminarse (borrado lógico vía estado) | Casilla "Activo" en edición + filtro "Estado" (Activo/Inactivo) en el listado | `/usuarios/personal/{id}/editar` y `/usuarios/personal` | Observación | Confirma que existe un mecanismo de baja lógica, diferente al ícono "Eliminar" (no probado) |
| Una "Jornada" asignada a un trabajador está vinculada a un cliente específico, fecha y turno | Formulario "Agregar Jornada" con campo "Cliente" | `/usuarios/personal/{id}/disponibilidad` | Observación | Confirma el modelo de asignación: Personal + Cliente + Fecha + Turno = Jornada |
| El pago (planilla) del personal depende de si el día trabajado es domingo o feriado | Líneas "Jornadas días domingos" y "Jornadas días feriados" en Planilla, y "Porcentaje de cálculo para días domingos" en Configuraciones | `/usuarios/personal/{id}/planilla` y `/configuraciones` | Observación | El módulo Feriados alimenta este cálculo — pendiente de confirmar la lógica exacta al analizar dicho módulo |
| Cada trabajador tiene tarifas configurables de forma individual (por hora, por jornada, por procedimiento, % domingo) | Pestañas "Jornadas" y "Procedimientos" en Configuraciones, todas editables | `/usuarios/personal/{id}/configuraciones` | Observación | No se observó una tarifa "por defecto" aplicada automáticamente a nuevos trabajadores — **hipótesis**: podría quedar en S/ 0.00 hasta que un admin la configure manualmente |

### 6.8 Casos de uso

**CU-08: Buscar/filtrar personal**
- **Actor:** Usuario administrador.
- **Flujo principal:** (1) Accede a `/usuarios/personal`. (2) Aplica filtros (Profesión, Nombres, Documento, Correo, Celular, Género, Estado, Origen). (3) "Buscar".
- **Resultado esperado:** Listado filtrado.

**CU-09: Agregar/Editar personal**
- **Actor:** Usuario administrador.
- **Flujo principal:** (1) "+ Añadir Personal" o ícono "Editar". (2) Completa datos generales, bancarios y profesionales, niveles y estado activo. (3) "Guardar".
- **Resultado esperado:** Registro de personal creado/actualizado.

**CU-10: Gestionar disponibilidad y asignar jornada**
- **Actor:** Usuario administrador (y posiblemente el propio trabajador desde otra interfaz no incluida en este backoffice, a confirmar).
- **Flujo principal:** (1) Ícono "Disponibilidad". (2) Revisa calendario de Horarios/Jornadas. (3) "Agregar Jornada": selecciona Fecha, Turno y Cliente. (4) "Guardar".
- **Resultado esperado:** Nueva jornada asignada, visible en el calendario "Jornadas" y disponible para el cálculo de Planilla.

**CU-11: Consultar planilla (nómina)**
- **Actor:** Usuario administrador.
- **Flujo principal:** (1) Ícono "Ver Planilla". (2) Selecciona mes/año. (3) Revisa desglose de ingresos/descuentos y el neto a pagar.
- **Resultado esperado:** Cálculo de nómina mensual visible, con posibilidad de ver el detalle de cada concepto (íconos de lupa junto a cada línea, no explorados en profundidad).

**CU-12: Configurar tarifas del personal**
- **Actor:** Usuario administrador.
- **Flujo principal:** (1) Ícono "Configuraciones". (2) Pestaña "Jornadas": define precio por hora, % domingo, costo por jornada. (3) Pestaña "Procedimientos": define precio por cada tipo de procedimiento. (4) "Guardar".
- **Resultado esperado:** Tarifas actualizadas, utilizadas en el próximo cálculo de Planilla.

### 6.9 Bugs y observaciones detectadas

**Observación (no confirmada como bug):** al hacer clic en el ícono "Disponibilidad" desde el listado, la navegación no fue inmediatamente visible en las primeras capturas (pantalla en blanco por unos segundos); tras esperar y volver a capturar, la pantalla cargó correctamente con todo su contenido (calendarios, leyendas, formulario). **Conclusión:** no se trata de un bug funcional, sino de una carga inicial lenta (posiblemente por el peso de los calendarios/librerías de fecha) — documentado aquí para dejar constancia de la investigación, no como defecto confirmado.

**Observación de calidad/consistencia:** se detectaron advertencias (warnings) recurrentes en la consola del navegador al cargar la pantalla de Disponibilidad:
- `'state' should be a method that returns an object in ./availability.js / ./global.js / ./item.js / ./payroll.js` — indica módulos de **Vuex** (gestor de estado de Vue) mal definidos (usan un objeto en vez de una función para `state`), lo cual es una mala práctica que puede causar que el estado se comparta entre instancias en vez de aislarse por componente.
- `Module vuetify-confirm needs vuetify instance. Use Vue.use(VuetifyConfirm, { vuetify })` — sugiere una inicialización incorrecta del plugin de confirmación de Vuetify (usado probablemente para los diálogos de confirmación de "Eliminar").
- **Impacto:** bajo en apariencia (no se observó fallo visible), pero son señales de deuda técnica que un equipo de desarrollo debería revisar, ya que podrían causar bugs sutiles de estado compartido entre componentes.

### 6.10 Hallazgos de seguridad (OWASP) — Módulo Personal

| # | Hallazgo | Evidencia | Categoría OWASP | Severidad |
|---|---|---|---|---|
| S-10 | Los números de cuenta bancaria y CCI del personal se muestran **en texto plano, sin enmascarar**, tanto en el formulario de edición como en la pantalla de Planilla | Observación directa de los campos "Número de cuenta sueldo" y "Número de cuenta interbancaria de cuenta sueldo" | A02:2021 (Cryptographic Failures) / Exposición de datos sensibles financieros | **Alto** — cualquier usuario con acceso de lectura a estos módulos ve datos bancarios completos sin necesidad; no se observó enmascaramiento parcial (ej. mostrar solo los últimos 4 dígitos) |
| S-11 | Igual que en Clientes, el campo "Contraseña" del personal no es obligatorio en el formulario de edición/alta | Campo sin asterisco | A07:2021 (Identification and Authentication Failures) | **Hipótesis / Bajo-Medio** |
| S-12 | Advertencias de consola de Vuex (`'state' should be a method...`) exponen nombres internos de módulos del frontend (`availability.js`, `global.js`, `item.js`, `payroll.js`) | Mensajes de consola capturados | A05:2021 (Security Misconfiguration) — Information Disclosure de bajo riesgo (nombres de arquitectura interna) | **Bajo** |

---

## 7. Módulo 4 — Usuarios → Administradores

**Estado: ✅ Analizado — 06/07/2026**

### 7.1 Descripción funcional

| Campo | Detalle |
|---|---|
| Nombre | Usuarios → Administradores |
| Objetivo | Gestionar las cuentas internas del backoffice (quiénes pueden iniciar sesión como administrador) y sus permisos de acceso por módulo |
| Pantallas | Listado `/usuarios/admin`, Alta `/usuarios/admin/crear`, Edición `/usuarios/admin/{id}/editar` |
| Información que maneja | Nombres, apellidos, correo electrónico, contraseña, módulos autorizados, estado activo/inactivo |
| Acciones permitidas | Buscar/filtrar, Añadir administrador, Editar, Eliminar |
| Dependencias | Determina qué módulos del backoffice puede ver cada administrador (ver 7.4) |

### 7.2 Pantalla: Listado de Administradores (`/usuarios/admin`)

**Filtros:** Nombres, Apellidos, Correo electrónico, Estado (Todos/Activo/Inactivo).

**Columnas:** Acciones, Nombres, Apellidos, Correo electrónico, Estado.

**Acciones por fila:** solo 2 iconos — 🔵 Editar, 🔴 Eliminar (no hay "Mis Servicios" ni "Disponibilidad", coherente con que los administradores no ejecutan servicios).

**Datos observados (solo para documentar la estructura, sin exponer más de lo necesario):** existen 3 cuentas de administrador en el sistema, todas con Estado "Activo". Una de ellas es una cuenta con nombre **"Prueba"** y correo de dominio `qa.com` — mismo patrón de dato de prueba dejado en producción que se observó en el módulo Clientes ("Cliente Prueba").

### 7.3 Pantalla: Agregar/Editar Administrador

Formulario: Nombres*, Apellidos*, Correo electrónico*, Contraseña (sin asterisco → opcional, mismo patrón que Clientes/Personal), campo **"Modules"** (multi-select con casillas) y casilla "Activo".

**Opciones completas del campo "Modules" (confirmado desplegando el selector):** `administradores`, `clientes`, `personal`, `servicios`, `reportes`, `sustancias`, `materiales`, `ordenes de servicio`, `feriados`, `notificaciones`.

**Hallazgo importante:** esta lista de 10 módulos coincide exactamente con la sección **"Apps"** del menú lateral, pero **no incluye ninguno de los módulos de la sección "Web"** (Banners, Historias, Nuestros servicios, Testimonios, Formulario de contacto, Términos y condiciones, Configuración). Ver hallazgo de seguridad S-13.

También se observa que "Usuarios" no es un único permiso: está desagregado en tres permisos independientes (`administradores`, `clientes`, `personal`), mientras que "Servicios" (que tiene 3 sub-pantallas: Categorías, Servicios, Tipos) y "Reportes" se manejan como un solo permiso genérico cada uno. Esto indica una granularidad de permisos inconsistente entre módulos.

### 7.4 Reglas de negocio identificadas

| Regla | Evidencia | Pantalla | Acción realizada | Resultado observado |
|---|---|---|---|---|
| Cada administrador tiene una lista explícita y editable de módulos a los que tiene acceso | Campo "Modules" (multi-select) en el formulario de edición, con 10 opciones posibles | `/usuarios/admin/1/editar` | Apertura del formulario de edición del propio usuario admin@icn.pe | La cuenta admin@icn.pe utilizada en este análisis tiene los 10 módulos marcados (acceso completo) |
| El sistema de permisos por módulo NO cubre la sección "Web" del menú | Comparación entre las 10 opciones del campo "Modules" y las 7 pantallas de la sección "Web" del sidebar | `/usuarios/admin/1/editar` vs. sidebar completo | Comparación directa | Cualquier administrador, sin importar qué módulos tenga asignados, podría acceder a Banners/Historias/Testimonios/Contacto/Términos/Configuración — **hipótesis a confirmar** creando un admin con permisos restringidos (acción no realizada por no crear cuentas de prueba adicionales sin autorización) |
| Los administradores pueden desactivarse sin eliminarse | Casilla "Activo" + filtro "Estado" (Activo/Inactivo) | `/usuarios/admin` | Observación | Mismo patrón de baja lógica que Clientes y Personal |
| La contraseña no es obligatoria al editar un administrador existente | Campo sin asterisco | `/usuarios/admin/1/editar` | Observación | Consistente con el patrón general del sistema: la contraseña solo se exige en algún otro punto del flujo no confirmado (posiblemente en un correo de invitación, o el campo real sí es obligatorio solo en la creación vía API aunque el frontend no lo marque) |

### 7.5 Casos de uso

**CU-13: Buscar/filtrar administradores**
- **Actor:** Usuario administrador con acceso al módulo "administradores".
- **Flujo principal:** (1) Accede a `/usuarios/admin`. (2) Filtra por Nombres/Apellidos/Correo/Estado. (3) "Buscar".

**CU-14: Agregar/Editar administrador y asignar permisos**
- **Actor:** Usuario administrador con acceso al módulo "administradores".
- **Flujo principal:** (1) "+ Añadir Personal" *(sic, ver Bug #5)* o ícono "Editar". (2) Completa Nombres, Apellidos, Correo. (3) Selecciona los módulos a los que tendrá acceso en "Modules". (4) Marca/desmarca "Activo". (5) "Guardar".
- **Resultado esperado:** Cuenta de administrador creada/actualizada con el conjunto de permisos elegido.

**CU-15: Eliminar administrador**
- **Actor:** Usuario administrador.
- **Flujo principal:** (1) Ícono "Eliminar". (2) *(No ejecutado — acción destructiva fuera de alcance, y especialmente sensible al tratarse de cuentas administrativas)*.

### 7.6 Bugs y observaciones detectadas

**Bug #5 — Textos de la interfaz de "Administradores" incorrectamente copiados del módulo "Personal"**
- **Cómo reproducirlo:** Ir a `/usuarios/admin`, observar el botón de alta; luego hacer clic en él.
- **Resultado esperado:** El botón debería decir "+ Añadir Administrador" y el formulario de alta debería titularse "Agregar Administrador".
- **Resultado obtenido:** El botón dice **"+ AÑADIR PERSONAL"**, y al hacer clic, el formulario de alta (`/usuarios/admin/crear`) se titula **"AGREGAR PERSONAL"** — ambos textos son un remanente de copiar la pantalla del módulo Personal para construir la de Administradores, sin actualizar los textos visibles.
- **Impacto:** Bajo-Medio — no afecta la funcionalidad (el formulario correcto de Administrador sí se carga, con los campos correctos), pero genera confusión y transmite una imagen de descuido/falta de pruebas de UI.
- **Severidad:** Baja.
- **Prioridad sugerida:** Media (fácil de corregir, alta visibilidad para cualquier admin que dé de alta usuarios).

**Observación de calidad de datos:** igual que en Clientes, existe una cuenta de administrador de prueba ("Prueba", correo `@qa.com`) activa en el ambiente de producción.

### 7.7 Hallazgos de seguridad (OWASP) — Módulo Administradores

| # | Hallazgo | Evidencia | Categoría OWASP | Severidad |
|---|---|---|---|---|
| S-13 | El sistema de permisos por módulo ("Modules") no cubre la sección "Web" del backoffice; estructuralmente, cualquier cuenta de administrador —sin importar su nivel de permisos asignado— parece tener acceso a la gestión de contenido público (Banners, Historias, Testimonios, Contacto, Términos, Configuración) | Comparación de las 10 opciones de "Modules" contra las 7 pantallas de la sección "Web" del menú | A01:2021 (Broken Access Control) | **Medio-Alto — ✅ CONFIRMADO en v1.11 (Módulo 11):** se recorrieron las 7 pantallas reales de la sección Web y ninguna presentó control de acceso adicional; el campo "Modules" no tiene opción alguna para ellas. **Sigue pendiente** confirmar con una cuenta de permisos restringidos si el *backend* también carece de validación (no solo el frontend), lo cual requeriría autorización explícita antes de probarse |
| S-14 | Existe una cuenta de administrador activa con credenciales de prueba (`Prueba` / `qa@qa.com`) en el ambiente de producción | Observación directa del listado `/usuarios/admin` | A05:2021 (Security Misconfiguration) / A07:2021 | **Medio** — una cuenta de prueba con nivel de administrador es una superficie de ataque innecesaria si sus credenciales son débiles o conocidas; se recomienda desactivarla o eliminarla si no está en uso |
| S-15 | No fue posible verificar si el backend valida realmente el arreglo de "Modules" en cada petición a la API, o si la restricción es solo cosmética en el frontend (oculta menús pero la API podría responder igual a cualquier token válido) | Extensión directa del hallazgo S-13 y de la hipótesis original sobre `module_access` | A01:2021 (Broken Access Control) | **Hipótesis — Alto si se confirmara que el backend no valida** — es el hallazgo más crítico pendiente de confirmar en todo el análisis; requeriría crear una cuenta de prueba con permisos restringidos e intentar llamar directamente a la API de un módulo no autorizado (prueba no destructiva pero sí activa, requiere autorización explícita del cliente antes de ejecutarla) |

---

## 8. Módulo 5 — Órdenes de Servicio

**Estado: ✅ Analizado — 06/07/2026**

### 8.1 Descripción funcional

| Campo | Detalle |
|---|---|
| Nombre | Órdenes de Servicio |
| Objetivo | Es el módulo núcleo del negocio: gestiona el pedido de un servicio de enfermería/salud a domicilio por parte de un cliente, su asignación a personal, su ejecución (una o más "citas") y su cobro |
| Pantallas | Listado `/ordenes-de-servicio` (también accesible filtrado por cliente o por personal desde "Mis Servicios"), Detalle de solo lectura `/ordenes-de-servicio/{id}/ver` |
| Información que maneja | Datos del servicio (número, fecha, total, tipo de voucher, origen, dirección), datos del paciente (pueden diferir del cliente que paga — ver 8.4), y una o más "Citas Generadas" (fecha/hora de atención, tipo de servicio, precio, estado, personal asignado, hora de entrada/salida, calificación de experiencia) |
| Acciones permitidas | Buscar/filtrar, Ver detalle, Cambiar estado, Cancelar |
| Dependencias | Módulo Clientes (paciente/cliente que origina la orden), módulo Personal (asignación y Planilla), módulo Servicios (Categoría/Servicio/Tipo de Servicio/Nivel), módulo Feriados (afecta tarifas del personal asignado a la cita) |

### 8.2 Pantalla: Listado de Órdenes de Servicio (`/ordenes-de-servicio`)

**Filtros disponibles:**

| Filtro | Tipo | Valores observados |
|---|---|---|
| Buscar Clientes | Autocompletar | — |
| Buscar Personal | Autocompletar | — |
| Número de Orden | Texto libre | — |
| Fecha de registro | Selector de fecha | — |
| Número documento del paciente | Texto libre | — |
| Categoría de Servicio | Select | Todos / Lic. en Enfermería o Técnico de Enfermería / Procedimientos de enfermería |
| Servicio | Select | Todos / Colocación de sondas / Endovenosos / Intramusculares / Lic. en Enfermería / Otros / Personal técnico de Enfermería |
| Tipo de Servicio | Select (depende del Servicio elegido — cascada, ej. Endovenosos → Canalización / Canalización y administración / Administración) | No enumerado por completo |
| Nivel | Select | Todos / Nivel 1 / Nivel 2 / Nivel 3 |
| Origen | Select | Todos / App / Web |
| Estado del Servicio | Select | Todos / Asignado / Cancelado / Completado / Pendiente / Pendiente Asignar Manualmente / Rechazado |

**Columnas de la tabla:** Acciones, Número Orden, Fecha de Registro, Paciente, Servicio, Tipo de Servicio, Personal Asignado, Total, Nivel Servicio, Origen. **Nota:** la tabla NO muestra una columna "Estado" visible, a pesar de que sí es un filtro disponible (ver hallazgo de UX en 8.6).

Se registraron 82 órdenes de servicio en total al momento del análisis.

**Acciones por fila (varían según la orden, no de forma consistente — ver 8.6):**
- 🔵 **"Ver"** (lupa) → `/ordenes-de-servicio/{id}/ver`, presente siempre.
- 🟠 **"Cambiar estado"** → abre un modal de confirmación: *"¿Estás seguro de cambiar el estado de la orden de servicio N° {id} a cancelado?"*. En la práctica, la única transición ofrecida por este botón es a "cancelado".
- 🔴 **"Cancelar"** → abre un modal de confirmación distinto: *"¿Estás seguro de cancelar la orden de servicio N° {id}?"*.
- Los íconos 🟠 y 🔴 solo aparecen en algunas filas; no aparecen en todas. **No se pudo determinar con certeza la regla exacta** que decide cuándo se muestran (ver 8.6 — se descartaron dos hipótesis iniciales con evidencia).

### 8.3 Pantalla: Ver Orden de Servicio (`/ordenes-de-servicio/{id}/ver`)

Pantalla de solo lectura, con tres bloques:

- **Datos del Servicio:** Número de Orden, Fecha de registro, Total (S/), Tipo de Voucher (ej. "Boleta"), Origen, Dirección (del lugar donde se presta el servicio).
- **Datos del Paciente:** Nombres, Correo electrónico, Tipo de Documento, Número de Documento, Celular. **Hallazgo importante:** estos datos son del **paciente atendido**, que puede ser una persona distinta del **cliente** que aparece en el listado principal (columna "Paciente" en el listado coincide con el nombre del cliente en los casos observados, pero el bloque se llama explícitamente "Datos del Paciente" y es independiente de la entidad Cliente — sugiere que un Cliente tipo Empresa podría solicitar servicios para distintos pacientes, o que un Cliente Persona Natural gestiona servicios para un familiar). **Hipótesis a confirmar** en el módulo Servicios/flujo de creación de orden (no observado, ya que las órdenes se originan aparentemente desde la App/Web del cliente, no desde el backoffice — no se encontró un botón "Añadir Orden" en este listado).
- **Citas Generadas:** tabla con Acciones, Fecha y hora de atención, Tipo de Servicio, Precio, Estado (ej. "Asignado"), Personal Asignado, Fecha y hora de entrada, Fecha y hora de salida, Calificación de experiencia. Una orden puede tener una o más citas.

**Regla de negocio confirmada:** una Orden de Servicio no se crea desde el backoffice (no existe un botón de alta en `/ordenes-de-servicio`); se origina desde la App o el sitio Web del cliente (consistente con que el 100% de las órdenes observadas tienen Origen "App"). El backoffice solo permite consultar, cambiar estado y cancelar.

### 8.4 Reglas de negocio identificadas

| Regla | Evidencia | Pantalla | Acción realizada | Resultado observado |
|---|---|---|---|---|
| Una Orden de Servicio agrupa una o más "Citas" (visitas concretas de atención) | Bloque "Citas Generadas" en el detalle, con su propia fecha/hora, precio, estado y personal | `/ordenes-de-servicio/{id}/ver` | Observación | Cada cita tiene su propio ciclo de vida (Estado, entrada/salida, calificación), distinto del estado general de la orden |
| Las órdenes no se crean desde el backoffice | Ausencia de botón "Añadir Orden" en el listado | `/ordenes-de-servicio` | Observación | Confirma que el flujo de creación vive en la App/Web del cliente, fuera del alcance de este backoffice |
| El sistema de calificación de experiencia se captura a nivel de cita, no de orden completa | Columna "Calificación de experiencia" en "Citas Generadas" | `/ordenes-de-servicio/{id}/ver` | Observación | Sugiere que el cliente califica cada visita individualmente, no el servicio global |
| El estado de una orden puede ser: Asignado, Cancelado, Completado, Pendiente, Pendiente Asignar Manualmente o Rechazado | Opciones completas del filtro "Estado del Servicio" | `/ordenes-de-servicio` | Observación | "Pendiente Asignar Manualmente" sugiere que existe una asignación automática de personal que puede fallar y requerir intervención manual del admin — **hipótesis, no confirmada** por no haberse encontrado el flujo de asignación manual en esta pasada |
| El Nivel de Servicio (1/2/3) de la orden debe coincidir con los Niveles habilitados del Personal asignado | Campo "Niveles" en el perfil de Personal (Módulo 3) + columna "Nivel Servicio" en la orden | Cruce entre `/usuarios/personal/{id}/editar` y `/ordenes-de-servicio` | Comparación de módulos | **Hipótesis razonable, no verificada activamente**: no se intentó asignar personal de nivel insuficiente a una orden de nivel superior |

### 8.5 Casos de uso

**CU-16: Buscar/filtrar órdenes de servicio**
- **Actor:** Usuario administrador.
- **Flujo principal:** (1) Accede a `/ordenes-de-servicio` (directo, o filtrado desde "Mis Servicios" de un Cliente o Personal específico). (2) Aplica cualquier combinación de los filtros de 8.2. (3) "Buscar".

**CU-17: Ver detalle de una orden**
- **Actor:** Usuario administrador.
- **Flujo principal:** (1) Ícono "Ver". (2) Revisa datos del servicio, del paciente y las citas generadas.

**CU-18: Cambiar estado / Cancelar una orden**
- **Actor:** Usuario administrador (cuando el ícono está disponible para esa fila).
- **Flujo principal:** (1) Ícono "Cambiar estado" o "Cancelar". (2) Confirma en el modal ("OK"). (3) *(No confirmado en este análisis — se canceló el modal en ambos casos para no alterar datos de producción)*.
- **Resultado esperado:** La orden pasa a estado "Cancelado".

### 8.6 Bugs y observaciones detectadas

**Bug #6 (hipótesis fundamentada, no confirmada al 100%) — Posible redundancia/confusión entre los botones "Cambiar estado" y "Cancelar"**
- **Evidencia:** Ambos íconos, al hacer clic, muestran un modal de confirmación cuyo efecto declarado es el mismo (cancelar la orden): "Cambiar estado" pregunta *"¿Estás seguro de cambiar el estado de la orden de servicio N° {id} a cancelado?"* y "Cancelar" pregunta *"¿Estás seguro de cancelar la orden de servicio N° {id}?"*.
- **Lo que no se confirmó:** no se presionó "OK" en ninguno de los dos modales (para no alterar datos reales de producción), por lo que no se pudo verificar si ambos botones ejecutan exactamente la misma acción en el backend, o si "Cambiar estado" en realidad permite otras transiciones (por ejemplo, a "Completado" o "Pendiente Asignar Manualmente") y el texto del modal mostrado fue específico a la orden 1211 por alguna condición particular de esa orden.
- **Impacto:** Si ambos botones hacen lo mismo, es una redundancia de interfaz confusa. Si "Cambiar estado" ofrece más opciones en otras órdenes, el hallazgo no aplica y debe corregirse esta nota.
- **Severidad:** Baja-Media (según se confirme).
- **Recomendación:** confirmar con el equipo de desarrollo o con una prueba controlada (con autorización expresa) sobre una orden de prueba, no de producción.

**Observación — No se pudo determinar la regla exacta que habilita los botones "Cambiar estado"/"Cancelar" por fila**
- Se probaron dos hipótesis y ambas fueron **descartadas con evidencia**:
  1. *"Solo aparecen si hay Personal Asignado"* → descartada: existen filas con Personal Asignado y sin embargo solo con el ícono "Ver" (ej. orden 1196, 1159, 1158, 1113 en la muestra revisada).
  2. *"Solo aparecen si el Estado no es Completado/Cancelado"* → descartada: al filtrar explícitamente por Estado = "Completado", varias de esas órdenes (ej. 1155, 1147, 1144, 1109) sí mostraban los íconos "Cambiar estado"/"Cancelar".
- **Conclusión honesta:** la condición real no fue identificada en esta sesión. Podría depender de un campo no visible en la lista (por ejemplo, si la fecha de la cita ya pasó, o de una combinación de estado de la cita individual dentro de "Citas Generadas" en vez del estado general de la orden). Se deja como pendiente explícito en la sección 10, en vez de afirmar una regla no verificada.

**Observación de UX:** "Estado del Servicio" es un filtro disponible pero no se muestra como columna en la tabla del listado, obligando a abrir cada orden (o aplicar el filtro) para conocer su estado actual.

### 8.7 Hallazgos de seguridad (OWASP) — Módulo Órdenes de Servicio

| # | Hallazgo | Evidencia | Categoría OWASP | Severidad |
|---|---|---|---|---|
| S-16 | El detalle de la orden expone datos personales y de contacto del paciente (nombres, correo, documento, celular, dirección del domicilio donde se presta el servicio) sin controles de enmascaramiento visibles | Observación directa de `/ordenes-de-servicio/{id}/ver` | A01:2021 (Broken Access Control) / privacidad de datos de salud-adyacentes | **Medio** — mismo patrón que S-07 en Clientes; se agrava porque aquí se revela además la dirección exacta donde se encuentra físicamente el paciente en la fecha de la cita |
| S-17 | Las acciones "Cambiar estado" y "Cancelar" no muestran ninguna advertencia adicional cuando la orden ya está en un estado terminal (ej. "Completado"), lo que podría permitir cancelar servicios ya prestados y cobrados | Los íconos de acción aparecieron incluso con el filtro "Estado = Completado" aplicado (ver Bug #6 / observación de 8.6) | A04:2021 (Insecure Design) | **Medio (hipótesis)** — no se confirmó ejecutando la acción; si se confirma, tendría impacto financiero/operativo (una orden ya cobrada podría quedar marcada como cancelada) |

---

## 9. Módulo 6 — Servicios (Categorías / Servicios / Tipos de Servicio)

**Estado: ✅ Analizado — 06/07/2026**

### 9.1 Descripción funcional

| Campo | Detalle |
|---|---|
| Nombre | Servicios (submódulo con 3 pantallas: Categorías, Servicios, Tipos de Servicio) |
| Objetivo | Definir el catálogo maestro de procedimientos/servicios que la empresa ofrece: su jerarquía (Categoría → Servicio → Tipo de Servicio), su precio base, su recargo de domingo, y los materiales/sustancias que consume cada uno |
| Pantallas | Categorías `/servicios/categorias`, Servicios `/servicios/servicios`, Tipos de Servicio `/servicios/tipos` (listado + edición `/servicios/tipos/{id}/editar`) |
| Información que maneja | Jerarquía de catálogo, precio, profesión requerida, nivel, recargo de domingo, materiales/sustancias necesarios |
| Acciones permitidas | Solo lectura en Categorías y Servicios; en Tipos de Servicio: buscar/filtrar y **Editar** (no se observó alta ni baja) |
| Dependencias | Alimenta a Órdenes de Servicio (Categoría/Servicio/Tipo de Servicio/Nivel) y a Personal (Configuraciones → Procedimientos); vincula con Materiales y Sustancias vía "Materiales Necesarios" |

### 9.2 Pantalla: Categorías de Servicio (`/servicios/categorias`)

Tabla de una sola columna ("Categoria del Servicio"), sin ningún botón de acción (ni editar, ni añadir, ni eliminar) confirmado por inspección de elementos interactivos de la página. Contiene exactamente 2 registros:
- Procedimientos de enfermería
- Lic. en Enfermería o Técnico de Enfermería

**Hallazgo:** esta pantalla parece ser un catálogo fijo, no administrable desde la interfaz (o su gestión requiere una acción no descubierta, como doble clic o un rol distinto). Se documenta como observación, no como afirmación categórica.

### 9.3 Pantalla: Servicios (`/servicios/servicios`)

Tabla de solo lectura con columnas "Categoria" y "Servicio", mostrando la relación Categoría→Servicio. 6 registros:

| Servicio | Categoría |
|---|---|
| Colocación de sondas | Procedimientos de enfermería |
| Endovenosos | Procedimientos de enfermería |
| Intramusculares | Procedimientos de enfermería |
| Lic. en Enfermería | Lic. en Enfermería o Técnico de Enfermería |
| Otros | Procedimientos de enfermería |
| Personal técnico de Enfermería | Lic. en Enfermería o Técnico de Enfermería |

Tampoco se observaron acciones de edición/alta/baja en esta pantalla.

### 9.4 Pantalla: Tipos de Servicio (`/servicios/tipos`)

Esta es la única de las tres pantallas con filtros y edición. Es, en la práctica, el **catálogo maestro de precios** del sistema.

**Filtros:** Nombre, Nivel (Todos/Nivel 1/2/3), Categoría de Servicio, Servicio.

**Columnas:** Acciones (solo Editar), Nombre, Profesión, Nivel, Precio, Porcentaje adicional (domingos), Categoría de Servicio, Servicio.

Se registraron 12 "Tipos de Servicio" en total, cada uno una combinación única de Nombre + Profesión + Nivel, por ejemplo: Canalización (Enfermera, Nivel 3, S/120.00), Canalización y administración (Enfermera, Nivel 3, sin precio configurado — "-"), Administración (Enfermera, Nivel 3, sin precio — "-"), Intramuscular (Enfermera, Nivel 1, S/60.00), Sonda Foley (Enfermera, Nivel 2, S/150.00), Sonda nasogástrica (Enfermera, Nivel 2, S/200.00), Servicio Básico/Medio/Avanzado (Enfermera, Niveles 1/2/3, S/19.16–20.18, con 50% de recargo domingo), Servicio Básico/Medio/Avanzado (Técnico, Niveles 1/2/3, S/10.83–12.08, con 50% de recargo domingo).

**Pantalla "Editar Tipo de Servicio" — campos:**
- Categoría del Servicio y Servicio (de solo lectura en este formulario).
- Procedimiento o tipo de servicio* (nombre editable).
- Descripción (texto libre, con contenido de tipo clínico, ej.: *"Canalizar una vía venosa periférica es una técnica invasiva que permite tener un catéter en el sistema vascular del paciente para administrar medicación."*).
- Precio*, Profesión* (select), Nivel* (select).
- Casillas **"Necesita Material"** y **"Necesita Sustancia"**.
- Bloque **"Materiales Necesarios"**: buscador + botón "Agregar Materiales", y una lista de materiales ya asociados (cada uno con un ícono para quitarlo). Ejemplo real para "Canalización": Catéter Abocath 22, Tegaderm 10x12, Extensión Dis, Jeringa 10cc, Cloruro de Sodio 9% 100cc, Guantes de Barrera.

**Hallazgo clave:** este es el eslabón que conecta el catálogo de Servicios con el módulo de **Materiales** (y presumiblemente **Sustancias**, vía la casilla "Necesita Sustancia", no explorada a fondo porque estaba desmarcada en el ejemplo revisado): cada procedimiento tiene una lista de materiales específicos (una especie de "bill of materials" clínico) que probablemente se descuentan del inventario cada vez que se ejecuta una cita de ese tipo — **hipótesis a confirmar** en los módulos Materiales/Sustancias.

### 9.5 Reglas de negocio identificadas

| Regla | Evidencia | Pantalla | Acción realizada | Resultado observado |
|---|---|---|---|---|
| El catálogo tiene una jerarquía de 3 niveles: Categoría de Servicio → Servicio → Tipo de Servicio | Las 3 pantallas del submódulo, cada una mostrando la relación con la anterior | `/servicios/categorias`, `/servicios/servicios`, `/servicios/tipos` | Observación | Jerarquía fija de catálogo, aparentemente no editable desde el backoffice en sus dos primeros niveles |
| El precio y el recargo de domingo de un servicio dependen de la combinación Nombre+Profesión+Nivel, no solo del servicio en sí | Existen 3 filas distintas para "Servicio Básico/Medio/Avanzado" según sea Enfermera o Técnico, cada una con su propio precio | `/servicios/tipos` | Observación | Confirma que el precio base varía por nivel de profesional, no es un precio único por procedimiento |
| Existe un recargo de domingo definido a nivel de Tipo de Servicio (50% para los "Servicio Básico/Medio/Avanzado"), independiente del recargo de domingo configurado individualmente por trabajador en Personal → Configuraciones | Columna "Porcentaje adicional(domingos)" aquí (50%) vs. el campo "Porcentaje de cálculo para días domingos" visto en el Módulo 3 (15% para un trabajador específico) | `/servicios/tipos` vs. `/usuarios/personal/{id}/configuraciones` | Comparación entre módulos | **Hallazgo relevante, no resuelto:** existen dos porcentajes de recargo de domingo distintos en el sistema (uno "global" por tipo de servicio, otro "individual" por trabajador) y no se pudo determinar cuál prevalece en el cálculo real de la Planilla — ver pendiente |
| Un Tipo de Servicio puede requerir Materiales, Sustancias, ambos o ninguno | Casillas "Necesita Material" / "Necesita Sustancia" independientes | `/servicios/tipos/{id}/editar` | Observación | El ejemplo revisado (Canalización) requiere Material pero no Sustancia |
| Algunos Tipos de Servicio no tienen precio configurado (aparecen con "-") | "Canalización y administración" y "Administración" muestran "-" en la columna Precio | `/servicios/tipos` | Observación | **Hipótesis:** podrían ser procedimientos que se cobran junto con otro (ej. incluidos en "Canalización") o simplemente no se ha completado su configuración — no se pudo confirmar sin acceder a una orden que los use |

### 9.6 Casos de uso

**CU-19: Consultar catálogo de Categorías y Servicios**
- **Actor:** Usuario administrador.
- **Flujo principal:** Navega a `/servicios/categorias` o `/servicios/servicios` para revisar la jerarquía del catálogo (solo lectura).

**CU-20: Editar un Tipo de Servicio**
- **Actor:** Usuario administrador.
- **Flujo principal:** (1) Accede a `/servicios/tipos`, filtra si es necesario. (2) Ícono "Editar". (3) Ajusta nombre, descripción, precio, profesión, nivel, y/o la lista de Materiales Necesarios. (4) "Guardar".
- **Resultado esperado:** Nuevo precio/configuración aplicado a futuras órdenes de ese tipo de servicio (no se probó el guardado real para no alterar el catálogo de precios de producción).

### 9.7 Bugs y observaciones detectadas

**Observación (no confirmada como bug):** no se encontró un botón de "Añadir" en ninguna de las 3 pantallas de este submódulo (ni Categorías, ni Servicios, ni Tipos de Servicio), lo que sugiere que el catálogo base es fijo/precargado y solo sus atributos (precio, descripción, materiales) son editables, no su estructura. Si esto no es intencional, sería una limitación relevante para el negocio (no podrían agregar un nuevo procedimiento sin intervención directa en base de datos).

### 9.8 Hallazgos de seguridad (OWASP) — Módulo Servicios

No se identificaron hallazgos de seguridad específicos de este submódulo más allá de los ya documentados de forma transversal (ausencia de headers de seguridad, S-04). Este módulo no maneja datos personales ni financieros de terceros.

---

## 10. Módulo 7 — Sustancias y Materiales

**Estado: ✅ Analizado — 06/07/2026**

### 10.1 Descripción funcional

| Campo | Detalle |
|---|---|
| Nombre | Sustancias y Materiales (dos pantallas independientes, con estructura muy similar) |
| Objetivo | Mantener los catálogos de nombres de sustancias (medicamentos/insumos clínicos genéricos) y materiales (insumos físicos desechables/reutilizables) que se usan en los procedimientos definidos en Tipos de Servicio |
| Pantallas | Sustancias `/sustancias` (listado + alta/edición), Materiales `/materiales` (listado + alta/edición) |
| Información que maneja | Sustancias: nombre + precio por aplicación. Materiales: solo nombre (sin precio ni cantidad/stock) |
| Acciones permitidas | Buscar por nombre, Crear, Editar, Eliminar (en ambas pantallas) |
| Dependencias | Referenciados desde Tipos de Servicio (Módulo 6) vía las casillas "Necesita Sustancia" / "Necesita Material" |

### 10.2 Pantalla: Sustancias (`/sustancias`)

**Filtro:** Nombre de la Sustancia. **Columnas:** Acciones, Sustancia, Precio. **Acciones:** Editar, Eliminar. Botón **"+ Crear Sustancia"**.

3 registros en total: Analgésicos (S/100.00), Antibióticos (S/120.00), Vitaminas (S/150.00). Los nombres son **categorías genéricas**, no medicamentos específicos por marca/principio activo.

**Formulario Crear/Editar Sustancia:** Nombre de la sustancia*, **Precio por aplicación*** (S/).

### 10.3 Pantalla: Materiales (`/materiales`)

**Filtro:** Nombre del Material. **Columnas:** Acciones, Material (única columna de datos — **sin precio**). **Acciones:** Editar, Eliminar. Botón **"+ Crear Material"**.

19 registros en total (ejemplos): Bolsa recolectora de orina, Cloruro de Sodio 9% 100cc (dos entradas: "01" y "02" con el mismo nombre — ver 10.6), Guantes # 7 estériles, Lidocaína jalea tubo, Gasas 10x10, Jeringa 10cc (dos entradas "01" y "02"), Cateter Abocath 22, Equipo de Venoclisis, Esparadrapo, Extensión Dis, Guantes de Barrera, Sonda Foley #, Sonda Nasogástrica #, Tegaderm 10x12, Tegaderm 6x7.

**Formulario Crear/Editar Material:** único campo, **Nombre del Material***. Sin precio, sin cantidad, sin unidad de medida, sin stock.

### 10.4 Reglas de negocio identificadas

| Regla | Evidencia | Pantalla | Acción realizada | Resultado observado |
|---|---|---|---|---|
| Las Sustancias tienen un precio fijo "por aplicación", independiente del Tipo de Servicio en el que se usen | Campo "Precio por aplicación*" en el formulario | `/sustancias/{id}/editar` | Observación | Sugiere que el cobro de una sustancia se suma aparte al precio del servicio, no está incluido en el precio del Tipo de Servicio |
| Los Materiales NO tienen precio ni control de stock/cantidad en esta pantalla | Formulario de Material solo tiene el campo "Nombre" | `/materiales/{id}/editar` | Observación | **Corrige una hipótesis planteada en el Módulo 6:** se había sugerido que "Materiales Necesarios" podría implicar descuento de inventario o costeo por material; con esta evidencia, es más probable que la lista de materiales de un Tipo de Servicio sea solo una **lista de referencia/checklist** (qué debe llevar el profesional), sin gestión de inventario ni impacto en el precio — el costo del material estaría ya incluido en el precio del Tipo de Servicio. **Esto sigue siendo una hipótesis** (no se encontró un módulo de "stock" o "almacén" en todo el sitemap) |
| Existen nombres de materiales aparentemente duplicados con prefijos numéricos ("01 CLORURO DE SODIO 9% 100CC" / "02 CLORURO DE SODIO 9% 100CC"; "01JERINGA 10CC" / "02 JERINGAS 10CC") | Observación directa del listado de Materiales | `/materiales` | Observación | **Hipótesis, no confirmada:** podría ser una convención interna para distinguir presentaciones/proveedores, o simplemente duplicados de captura sin limpiar — ver Bug/observación en 10.6 |

### 10.5 Casos de uso

**CU-21: Crear/Editar Sustancia**
- **Actor:** Usuario administrador.
- **Flujo principal:** (1) "+ Crear Sustancia" o ícono Editar. (2) Completa Nombre y Precio por aplicación. (3) Guardar.

**CU-22: Crear/Editar Material**
- **Actor:** Usuario administrador.
- **Flujo principal:** (1) "+ Crear Material" o ícono Editar. (2) Completa Nombre. (3) Guardar.

**CU-23: Eliminar Sustancia/Material**
- **Actor:** Usuario administrador.
- **Flujo principal:** Ícono Eliminar. *(No ejecutado — acción destructiva fuera de alcance; adicionalmente, eliminar una Sustancia/Material referenciado por un Tipo de Servicio podría dejar una referencia rota — hipótesis no verificada)*.

### 10.6 Bugs y observaciones detectadas

**Observación de calidad de datos:** en el catálogo de Materiales se observan pares de nombres casi idénticos con prefijos numéricos distintos ("01 ..." / "02 ..."), por ejemplo para Cloruro de Sodio 9% 100cc y para Jeringa 10cc. No se pudo determinar si son duplicados por error de captura o si el prefijo tiene un significado de negocio (ej. distintas presentaciones o proveedores). Se recomienda validar con el equipo de operaciones antes de asumir que es un bug de datos duplicados.

### 10.7 Hallazgos de seguridad (OWASP) — Módulo Sustancias y Materiales

No se identificaron hallazgos de seguridad específicos más allá de los ya documentados de forma transversal (S-04, ausencia de headers de seguridad). Estos módulos no manejan datos personales.

---

## 11. Módulo 8 — Reportes

**Estado: ✅ Analizado — 06/07/2026**

### 11.1 Descripción funcional

| Campo | Detalle |
|---|---|
| Nombre | Reportes → Rol |
| Objetivo | Presentar, en formato de calendario/matriz, los turnos (Jornadas) de todo el personal para un mes determinado, y permitir exportarlos a Excel |
| Pantalla | `/reportes/rol` |
| Información que maneja | Nombre y Profesión del trabajador, y sus turnos asignados día por día (mismos códigos de turno vistos en Personal → Disponibilidad: Mañana, Tarde, Noche, combinaciones, No Disponible) |
| Acciones permitidas | Filtrar por Cliente/Personal/Fecha, Buscar, Exportar a Excel |
| Dependencias | Se alimenta de los mismos datos de "Jornadas" vistos en Personal → Disponibilidad (Módulo 3) |

### 11.2 Pantalla: Rol (`/reportes/rol`)

**Filtros:** Clientes (buscador), Personal (buscador), Fecha. Botón adicional **"EXCEL"** (exportación) junto a Limpiar/Buscar.

**Vista principal:** "Rol del mes de Julio" — una tabla con una fila por trabajador (columnas Nombre, Profesión) y una columna por cada día del mes, mostrando el turno asignado ese día (con el mismo esquema de colores/códigos: MTN = Mañana-Tarde-Noche, N = Noche, etc., según la leyenda mostrada al pie). Incluye una fila **"Total"** con la cantidad de trabajadores con turno asignado cada día.

**Regla de negocio confirmada:** este reporte consolida en una sola vista los datos de "Jornadas" que en el Módulo 3 se veían de forma individual por trabajador (`/usuarios/personal/{id}/disponibilidad`), permitiendo al admin visualizar la cobertura de personal día por día para todo el equipo.

### 11.3 Reglas de negocio identificadas

| Regla | Evidencia | Pantalla | Acción realizada | Resultado observado |
|---|---|---|---|---|
| El reporte de Rol usa exactamente la misma taxonomía de turnos que la pantalla de Disponibilidad individual del Personal | Misma leyenda de colores/códigos (Mañana, Tarde, Noche, combinaciones, No Disponible) | `/reportes/rol` vs. `/usuarios/personal/{id}/disponibilidad` | Comparación visual | Confirma que ambas pantallas leen la misma fuente de datos de "Jornadas" |
| El reporte permite filtrar por Cliente, lo que sugiere que cada Jornada individual también está asociada a un cliente (coherente con el formulario "Agregar Jornada" del Módulo 3, que pedía seleccionar un Cliente) | Filtro "Clientes" en `/reportes/rol` | `/reportes/rol` | Observación | Refuerza el modelo Personal+Cliente+Fecha+Turno = Jornada documentado en el Módulo 3 |

### 11.4 Casos de uso

**CU-24: Consultar y exportar el Rol de turnos**
- **Actor:** Usuario administrador con acceso al módulo "reportes".
- **Flujo principal:** (1) Accede a `/reportes/rol`. (2) Opcionalmente filtra por Cliente, Personal o Fecha. (3) "Buscar" para refrescar la vista, o "Excel" para exportar el reporte.
- **Resultado esperado:** Vista de calendario con los turnos del personal para el período seleccionado, o un archivo Excel descargado con la misma información.

### 11.5 Bugs y observaciones detectadas

No se detectaron bugs en esta pantalla durante la revisión. No se ejecutó la exportación a Excel para evitar generar una descarga de datos reales sin necesidad (acción de bajo riesgo, pero se prefirió no ejecutarla sin un fin concreto).

---

## 12. Módulo 9 — Feriados

**Estado: ✅ Analizado — 06/07/2026**

### 12.1 Descripción funcional

| Campo | Detalle |
|---|---|
| Nombre | Feriados (dos pantallas: Jornadas y Servicios) |
| Objetivo | Mantener el calendario de feriados peruanos relevantes para el negocio, con sus recargos porcentuales, usados tanto para el cálculo de la Planilla del Personal (Módulo 3) como —presumiblemente— para el precio cobrado al cliente en esas fechas |
| Pantallas | `/feriados/jornadas`, `/feriados/servicios` |
| Información que maneja | Fecha, Nombre del feriado, Porcentaje(s) de recargo, Turno(s) afectados |
| Acciones permitidas | Agregar Feriado, Editar, Eliminar (en ambas pantallas) |
| Dependencias | Personal → Planilla (línea "Jornadas días feriados"), y posiblemente el precio cobrado en Órdenes de Servicio para citas en fecha feriada |

### 12.2 Pantalla: Feriados → Jornadas (`/feriados/jornadas`)

**Columnas:** Acciones, Fecha, Nombre, Porcentaje, Turno. Botón "+ Agregar Feriado".

Ejemplos observados: Batalla de Ayacucho (09/12/2026, 15%), Día de la Fuerza Aérea del Perú (23/07/2026, 15%), Batalla de Junín (06/08/2026, 15%), Combate Naval de Angamos (08/10/2026, 25%), Santa Rosa de Lima (30/08/2026, 25%), Fiestas Patrias. (29/07/2026, 50%), Fiestas Patrias (28/07/2026, 50%), San Pedro y San Pablo (29/06/2026, 25%), Día de la Madre (14/05/2026, 25%), Día del Trabajo (01/05/2026, 50%), Viernes Santo (07/04/2026, 25%), Jueves Santo (06/04/2026, 25%), Noche vieja (31/12/2026, 100%).

**Formulario Agregar/Editar:** Fecha de registro, Nombre, **Porcentaje** (un solo valor, sin distinguir cliente/personal), Turno (selector, ej. "Mañana-Tarde-Noche").

### 12.3 Pantalla: Feriados → Servicios (`/feriados/servicios`)

**Columnas:** Acciones, Fecha, Nombre, **Porcentaje cliente**, **Porcentaje personal**, Turno. Botón "+ Agregar Feriado" (mismo texto que en Jornadas).

Ejemplos observados: Noche Vieja 22 (31/12/2026, 100% cliente / 100% personal, turno Noche), Navidad (25/12/2026, 100%/50%, Mañana-Tarde-Noche), Noche Vieja (24/12/2026, 100%/100%, Noche), Día de la Inmaculada Concepción (08/12/2026, 50%/25%), Día de los Muertos (01/11/2026, 50%/25%), Combate de Angamos (08/10/2026, 50%/25%), Día de la Madre (14/05/2026, 50%/25%), Santa Rosa de Lima (30/08/2026, 50%/50%), Fiestas Patrias 2 (29/07/2026, 100%/50%), Fiestas Patrias 1 (28/07/2026, 100%/50%), San Pedro y San Pablo (29/06/2026, 50%/25%), Día del trabajo (01/05/2026, 100%/50%), Viernes Santo (07/04/2026, 50%/25%).

**Formulario Agregar/Editar:** Fecha de registro, Nombre, **Porcentaje de cliente**, **Porcentaje de personal** (dos valores independientes), Turno.

### 12.4 Reglas de negocio identificadas

| Regla | Evidencia | Pantalla | Acción realizada | Resultado observado |
|---|---|---|---|---|
| El recargo de un feriado se define por Turno (Mañana/Tarde/Noche/combinaciones), no de forma plana para todo el día | Campo "Turno" en ambos formularios de feriado | `/feriados/jornadas`, `/feriados/servicios` | Observación | Un feriado puede tener recargo solo en ciertos turnos (ej. "Noche Vieja" solo aplica en turno Noche) |
| El recargo de feriado para el personal es distinto del recargo cobrado al cliente | Columnas separadas "Porcentaje cliente" / "Porcentaje personal" en `/feriados/servicios` | `/feriados/servicios` | Observación | El negocio puede cobrar al cliente un % distinto del que paga de más al personal en un feriado (margen/comisión adicional en fechas especiales) |
| Existen dos calendarios de feriados mantenidos de forma independiente para el mismo conjunto de fechas del año | Comparación directa: mismas fechas aparecen en ambas pantallas pero con nombres ligeramente distintos ("Fiestas Patrias"/"Fiestas Patrias." en Jornadas vs. "Fiestas Patrias 1"/"Fiestas Patrias 2" en Servicios; "Noche vieja" vs. "Noche Vieja"/"Noche Vieja 22") y con un solo Porcentaje en Jornadas vs. dos Porcentajes en Servicios | `/feriados/jornadas` vs. `/feriados/servicios` | Comparación entre pantallas | **Hallazgo relevante, ver Bug #7** |

### 12.5 Casos de uso

**CU-25: Agregar/Editar/Eliminar un feriado (Jornadas o Servicios)**
- **Actor:** Usuario administrador.
- **Flujo principal:** (1) "+ Agregar Feriado" o ícono Editar en la pantalla correspondiente. (2) Completa Fecha, Nombre, Porcentaje(s) y Turno. (3) Guardar.
- **Resultado esperado:** El feriado queda disponible para el cálculo de recargos en Planilla (y, se presume, en el precio cobrado en Órdenes de Servicio de esa fecha).
- **Nota de riesgo operativo:** al existir dos listas independientes, un administrador que agregue un feriado nuevo solo en una de las dos pantallas dejaría la otra desactualizada (ver Bug #7).

### 12.6 Bugs y observaciones detectadas

**Bug #7 — Dos calendarios de feriados mantenidos de forma independiente, con datos inconsistentes entre sí**
- **Cómo reproducirlo:** Comparar el contenido de `/feriados/jornadas` y `/feriados/servicios` para el mismo rango de fechas (ej. julio-diciembre 2026).
- **Resultado esperado:** Un único calendario de feriados consistente, o al menos que ambas vistas reflejen exactamente las mismas fechas, nombres y turnos (aunque los porcentajes puedan diferir legítimamente entre cliente y personal).
- **Resultado obtenido:** Los nombres no coinciden exactamente entre ambas listas para lo que aparenta ser el mismo feriado (ej. "Fiestas Patrias" / "Fiestas Patrias." en una pantalla vs. "Fiestas Patrias 1" / "Fiestas Patrias 2" en la otra; "Noche vieja" vs. "Noche Vieja" / "Noche Vieja 22"), y la estructura de datos es distinta (un porcentaje en Jornadas, dos porcentajes —cliente/personal— en Servicios).
- **Impacto:** Alto (operativo/financiero) — si estas dos listas alimentan cálculos distintos (pago al personal vs. cobro al cliente) sin estar sincronizadas, un feriado agregado o corregido en una pantalla y no en la otra generaría inconsistencias entre lo que se cobra al cliente y lo que se le paga al personal, o un feriado directamente ausente de uno de los dos cálculos.
- **Severidad:** Alta.
- **Prioridad sugerida:** Alta — se recomienda consolidar en una sola fuente de verdad para el calendario de feriados, con los dos porcentajes (cliente/personal) en un mismo registro, en vez de dos pantallas separadas.

### 12.7 Hallazgos de seguridad (OWASP) — Módulo Feriados

No se identificaron hallazgos de seguridad específicos de este módulo. El Bug #7 se documenta como hallazgo de integridad de datos (no de seguridad).

---

## 13. Módulo 10 — Notificaciones

**Estado: ✅ Analizado — 06/07/2026**

### 13.1 Descripción funcional

| Campo | Detalle |
|---|---|
| Nombre | Notificaciones |
| Objetivo | Consultar el historial de notificaciones enviadas a clientes y/o personal, y crear manualmente notificaciones masivas dirigidas a un segmento de usuarios |
| Pantallas | Listado `/notificaciones`, Alta `/notificaciones/crear` |
| Información que maneja | Título, mensaje, tipo (categoría/evento), fecha, origen (quién/qué la generó) |
| Acciones permitidas | Buscar/filtrar, Crear notificación manual. **No se detectaron acciones de editar ni eliminar por fila** (ver 13.6) |
| Dependencias | Módulo Órdenes de Servicio (varios "Tipo" de notificación corresponden 1 a 1 con eventos del ciclo de vida de la orden: Nueva Orden, Cancelación de orden, Servicio Aprobado, Servicio Finalizado, notificación de asignamiento manual — este último conecta directamente con el estado "Pendiente Asignar Manualmente" documentado en el Módulo 5) |

### 13.2 Pantalla: Listado de Notificaciones (`/notificaciones`)

**Filtros disponibles:**

| Filtro | Tipo | Valores observados |
|---|---|---|
| Título | Texto libre | — |
| Mensaje | Texto libre | — |
| Tipo | Select | Todos, Nueva Orden, Cancelación de orden, Clientes, Enfermeras/Técnicos, Notificación de asignamiento de servicio manual, Notificación de inicio de jornada del personal, Notificación de termino de jornada del personal, Nuevo Servicio, Recordatorio del servicio para el cliente, Recordatorio del servicio para el personal, Servicio Aprobado, Servicio Finalizado, Todos los usuarios (14 opciones en total, incluyendo "Todos") |
| Origen | Select | Todos, Sistema, Web |
| Fecha | Selector de fecha | — |

**Columnas de la tabla:** Título, Mensaje, Tipo, Fecha, Origen. La columna "Título" tiene indicador de orden (ordenable); no se confirmó si las demás columnas también lo son.

**Sin columna "Acciones"** — a diferencia de todos los demás módulos analizados hasta ahora (Clientes, Personal, Administradores, Órdenes de Servicio, Servicios, Sustancias, Materiales, Feriados), el listado de Notificaciones no muestra íconos de editar ni eliminar por fila (ver 13.6).

**Registros observados (solo para documentar estructura, sin datos personales):**
- Origen = "Web": ejemplos con Tipo = "Enfermeras/Técnicos" — "Asistencia" (recordatorio de marcación de ingreso/salida), "CORTE DEL 01 AL 25 DE FEBRERO 2025", "RECTIFICACION DEL 01 AL 25 DE AGOSTO" (dos apariciones), "1er Corte". Estos títulos sugieren comunicados administrativos/de nómina redactados manualmente por un admin.
- Origen = "Sistema": ejemplos — "Se aprobó tu servicio" (Tipo: Servicio Aprobado), "Han solicitado tu servicio" (Tipo: Nuevo Servicio), "Se generó tu orden de servicio Nro. 1211" (Tipo: Nueva Orden), "La orden Nro. 1208 ha sido cancelada" (Tipo: Cancelación de orden). Estos títulos/mensajes son generados automáticamente por el backend ante eventos concretos de una Orden de Servicio, y referencian el número de orden.

### 13.3 Pantalla: Crear Notificación (`/notificaciones/crear`)

Formulario simple: **Título\*** (texto), **Mensaje\*** (texto), **Tipo\*** (radio buttons, solo 3 opciones: `Clientes`, `Enfermeras/Técnicos`, `Todos los usuarios`). Botones **GUARDAR** / **VOLVER**. No se completó ni guardó el formulario (para no enviar una notificación real a usuarios de producción); solo se inspeccionó su estructura.

**Hallazgo clave:** el conjunto de "Tipo" disponible al **crear** una notificación (3 valores, todos de alcance amplio/segmento) es un subconjunto mucho más reducido que el conjunto completo de "Tipo" visible en el **filtro** del listado (14 valores). Esto confirma que los 11 valores restantes (Nueva Orden, Cancelación de orden, Servicio Aprobado, Servicio Finalizado, Nuevo Servicio, Notificación de asignamiento de servicio manual, Notificación de inicio/término de jornada del personal, Recordatorio del servicio para el cliente/personal) son generados **únicamente por el sistema** (backend) ante eventos automáticos, y no están disponibles como opción manual para un administrador. Es decir, "Tipo" en este módulo mezcla dos conceptos distintos: (a) el **segmento/audiencia** de una notificación manual (Clientes / Enfermeras-Técnicos / Todos), y (b) la **categoría de evento** de una notificación automática del sistema — ambos se listan en la misma columna/filtro "Tipo", lo cual puede ser confuso para quien interpreta el listado sin este contexto.

### 13.4 Reglas de negocio identificadas

| Regla | Evidencia | Pantalla | Acción realizada | Resultado observado |
|---|---|---|---|---|
| Una notificación tiene un "Origen" de solo dos valores posibles: Sistema o Web | Dropdown "Origen" del filtro con exactamente 3 opciones (Todos/Sistema/Web) | `/notificaciones` | Apertura del selector "Origen" | Confirma que toda notificación es generada automáticamente por el backend ("Sistema") o creada manualmente por un administrador desde este backoffice ("Web") — no existe un tercer origen (ej. "App") |
| Las notificaciones manuales (Origen = Web) solo pueden dirigirse a un segmento amplio: Clientes, Enfermeras/Técnicos, o Todos los usuarios; no es posible dirigir una notificación manual a un cliente o trabajador específico desde este formulario | Formulario "Crear Notificación" solo ofrece esos 3 radios, sin buscador de usuario individual | `/notificaciones/crear` | Observación del formulario | No existe la opción de notificación individual/dirigida desde este módulo (a diferencia de, por ejemplo, la asignación de una Jornada a un Cliente específico en el Módulo 3) |
| Existen al menos 6 eventos del ciclo de vida de la Orden de Servicio que generan una notificación automática: creación de la orden, aprobación del servicio, solicitud/nuevo servicio, cancelación de la orden, finalización del servicio, y asignación manual de servicio | Valores del filtro "Tipo" que no están disponibles en el formulario de creación manual (Nueva Orden, Servicio Aprobado, Nuevo Servicio, Cancelación de orden, Servicio Finalizado, Notificación de asignamiento de servicio manual) cruzados con los estados de Orden de Servicio documentados en el Módulo 5 | `/notificaciones` vs. Módulo 5 (Órdenes de Servicio) | Comparación entre módulos | El Tipo "Notificación de asignamiento de servicio manual" corresponde muy probablemente al estado "Pendiente Asignar Manualmente" de la Orden de Servicio (Módulo 5) — **hipótesis razonable por coincidencia de nombre, no confirmada activamente generando ese escenario** |
| El listado de Notificaciones no ofrece edición ni eliminación de registros individuales | Ausencia de columna "Acciones" y de cualquier ícono por fila | `/notificaciones` | Observación | A diferencia de todos los demás catálogos del sistema, este módulo parece ser de solo consulta + creación, sin mantenimiento posterior de los registros ya creados |

### 13.5 Casos de uso

**CU-26: Buscar/filtrar notificaciones**
- **Actor:** Usuario administrador con acceso al módulo "notificaciones".
- **Flujo principal:** (1) Accede a `/notificaciones`. (2) Aplica filtros (Título, Mensaje, Tipo, Origen, Fecha). (3) "Buscar".
- **Flujos alternativos:** "Limpiar" restablece los filtros.
- **Resultado esperado:** Listado filtrado de notificaciones históricas (tanto automáticas como manuales).

**CU-27: Crear notificación manual**
- **Actor:** Usuario administrador.
- **Precondiciones:** Sesión iniciada, acceso al módulo "notificaciones".
- **Flujo principal:** (1) Clic en "+ Crear Notificación". (2) Completa Título y Mensaje. (3) Selecciona el segmento destinatario en "Tipo" (Clientes / Enfermeras-Técnicos / Todos los usuarios). (4) Clic en "Guardar".
- **Flujos alternativos:** "Volver" cancela sin guardar. *(No se ejecutó el guardado real para no enviar una notificación efectiva a usuarios de producción)*.
- **Resultado esperado:** Notificación creada con Origen = "Web", visible en el listado y (se presume) enviada/push a los usuarios del segmento elegido — el mecanismo de entrega real (push notification, correo, in-app) no pudo confirmarse desde el backoffice.

### 13.6 Bugs y observaciones detectadas

**Observación (no confirmada como bug):** el listado de Notificaciones carece de columna "Acciones" y de cualquier posibilidad de editar o eliminar un registro ya creado, algo inconsistente con el resto de módulos del sistema (todos los demás catálogos permiten al menos Editar y Eliminar). Podría ser una decisión de diseño intencional (las notificaciones, una vez enviadas, no deberían alterarse retroactivamente) o una funcionalidad no implementada. Se documenta como observación, no como defecto confirmado.

**Observación de UX:** la columna/filtro "Tipo" mezcla dos taxonomías distintas sin distinguirlas visualmente (segmento de audiencia para notificaciones manuales vs. categoría de evento para notificaciones automáticas del sistema — ver 13.3). Esto podría dificultar la lectura del listado a un usuario nuevo sin este contexto.

### 13.7 Hallazgos de seguridad (OWASP) — Módulo Notificaciones

No se identificaron hallazgos de seguridad específicos de este módulo más allá de los ya documentados de forma transversal (S-04, ausencia de headers de seguridad). El formulario de creación no fue completado/enviado, por lo que no se pudo evaluar si existe validación de longitud/sanitización del campo "Mensaje" (riesgo teórico de XSS si el mensaje se renderiza sin escapar en la app/web del cliente final — **hipótesis, no probada**, ya que hacerlo requeriría enviar una notificación real).

---

## 14. Módulo 11 — Sección Web (Gestión de Contenido del Sitio Público)

**Estado: ✅ Analizado — 06/07/2026 — Último módulo del sitemap confirmado**

### 14.1 Descripción funcional

| Campo | Detalle |
|---|---|
| Nombre | Sección "Web" (7 pantallas independientes) |
| Objetivo | Administrar el contenido del sitio web público/institucional de ICN: imágenes promocionales, historia de la empresa, catálogo comercial de servicios, testimonios de clientes, mensajes recibidos por el formulario público de contacto, texto legal de términos y condiciones, y datos de contacto públicos |
| Pantallas | Banners `/banners`, Historias `/historias`, Nuestros servicios `/empresa`, Testimonios `/testimonios`, Formulario de contacto `/contacto`, Términos y condiciones `/terminos-y-condiciones`, Configuración `/Configuracion` |
| Información que maneja | Imágenes, textos enriquecidos (HTML vía editor WYSIWYG), datos de leads/prospectos (nombre, teléfono, correo, mensaje) capturados desde el sitio público, texto legal, número(s) de teléfono de contacto público |
| Acciones permitidas | Varía por pantalla — ver 14.2 a 14.8 |
| Dependencias | Ninguna con los demás módulos "Apps" (Clientes, Personal, Órdenes, etc.); es contenido de marketing/institucional independiente. Confirma con evidencia completa el hallazgo S-13: ninguna de estas 7 pantallas está cubierta por el sistema de permisos "Modules" del Administrador (Módulo 4) |

**Nota estructural importante:** a diferencia de la sección "Apps" (donde cada módulo es un catálogo de negocio con reglas complejas), la sección "Web" es, en esencia, un mini-CMS (sistema de gestión de contenido) para el sitio institucional. Las 7 pantallas se dividen en dos patrones claramente distintos:
- **Listados editables (CRUD de N registros):** Banners, Historias, Nuestros servicios, Testimonios.
- **Pantallas singleton (un solo registro/documento, sin listado):** Formulario de contacto (de solo lectura, es un buzón de leads), Términos y condiciones (un solo documento de texto), Configuración (un solo formulario de datos de contacto).

### 14.2 Pantalla: Banners (`/banners`)

Listado con una única columna de datos, **"Imagen"**, más "Acciones" (Editar/Eliminar). Botón **"AÑADIR BANNER"**. 3 registros observados (imágenes de personal de enfermería, usadas presumiblemente como carrusel/hero del sitio público).

**Formulario Agregar/Editar Banner:** un único campo, **"Seleccionar imagen"** (carga de archivo). Sin título, sin texto alternativo (alt), sin enlace/URL de destino, sin orden/posición configurable.

### 14.3 Pantalla: Historias (`/historias`)

Listado con columnas **Imagen**, **Descripción** (texto enriquecido, con párrafos), Acciones (Editar/Eliminar). Botón **"AÑADIR HISTORIA"**. 2 registros: contenido sobre la misión de la empresa y la historia/trayectoria de ICN (fundación, evolución del servicio a lo largo de los años).

**Formulario Agregar/Editar Historia:** "Seleccionar imagen" + editor de texto enriquecido (WYSIWYG) con barra de herramientas completa (negrita, cursiva, subrayado, tachado, cita, código, encabezados H1/H2, listas, sub/superíndice, indentación, alineación, color de texto/resaltado, tipografía, enlaces, imágenes y video embebidos). **Ver Bug #8** sobre el título incorrecto de esta pantalla en modo edición.

### 14.4 Pantalla: Nuestros servicios (`/empresa`)

**Nota de nomenclatura:** confirma la inconsistencia ya documentada en el Mapa de módulos (sección 2): la etiqueta del menú lateral dice "Nuestros servicios" pero la ruta real es `/empresa`.

Listado con columnas **Imagen**, **Título**, **Descripción** (texto enriquecido con listas), Acciones (Editar/Eliminar). Botón **"AÑADIR SERVICIO"**. 4 registros, que en conjunto arman la sección "Nuestros Servicios" del sitio público: Procedimientos de enfermería, Equipamiento Médico, Cuidados de Enfermería, Otros servicios — cada uno con una lista de viñetas de prestaciones específicas (ej. colocación de vías, sonda Foley, bombas de infusión, interconsultas con especialistas, etc.).

**Formulario Agregar/Editar Servicio (contenido web):** Título* (texto), editor WYSIWYG (mismo que Historias), "Seleccionar imagen". El título de esta pantalla de edición sí es correcto: **"EDITAR SERVICIO"**.

**Nota de nomenclatura interna:** esta entidad de contenido ("Servicio" en el CMS del sitio web) es completamente independiente de la entidad de negocio **Servicio** documentada en el Módulo 6 (Categoría→Servicio→Tipo de Servicio); comparten nombre mas no relación alguna en el sistema — para evitar ambigüedad, en este documento se la referencia como **"Servicio Web (contenido)"** en el Modelo de datos.

### 14.5 Pantalla: Testimonios (`/testimonios`)

Listado con columnas **Imagen**, **Nombre/Cargo/Empresa**, **Contenido** (texto enriquecido, cita del testimonio), Acciones (Editar/Eliminar). Botón **"AÑADIR TESTIMONIO"**. 3 registros: testimonios firmados con nombre, cargo y compañía del cliente corporativo (ej. gerentes de acceso institucional, gerentes generales), citando la calidad del servicio de enfermería a domicilio.

**Formulario Agregar/Editar Testimonio:** Nombre*, Cargo*, Empresa*, editor WYSIWYG para el contenido de la cita, "Seleccionar imagen". Título de la pantalla de edición correcto: **"EDITAR TESTIMONIO"**.

**Observación de nomenclatura de marca (no confirmada como error):** el contenido de los testimonios se refiere a la empresa como **"Intensive Home Care"**, mientras que el resto del sistema (incluyendo el texto legal de Términos y condiciones) usa consistentemente la sigla **"ICN"**. **Hipótesis:** "Intensive Home Care" podría ser el nombre comercial completo de la empresa y "ICN" su sigla/nombre de sistema (ej. "Intensive Care Nursing" o similar) — no se pudo confirmar el significado exacto de la sigla ICN en ningún punto del sistema.

### 14.6 Pantalla: Formulario de contacto (`/contacto`)

A diferencia de las 3 pantallas anteriores, esta **no es un catálogo administrable**: es un buzón de solo lectura de los mensajes recibidos a través del formulario de contacto público del sitio web.

**Filtros:** Fecha, Nombre, Teléfono, Correo. Botones: Limpiar, Buscar, **Exportar** (a Excel, no ejecutado).

**Columnas:** Fecha, Nombre, Teléfono, Correo, "Ver detalle" (ícono de ojo — único, sin editar ni eliminar). Al hacer clic en "Ver detalle" se abre un modal **"Detalle"** que muestra únicamente el campo **Mensaje** (texto libre) del remitente, con un botón "Cerrar".

**Sin botón "Añadir"** — coherente con que estos son registros generados por visitantes del sitio público, no por el administrador.

### 14.7 Pantalla: Términos y condiciones (`/terminos-y-condiciones`)

**Pantalla singleton** (un único documento, sin listado ni múltiples registros): un solo editor de texto enriquecido (WYSIWYG, misma barra de herramientas que Historias/Nuestros servicios/Testimonios) precargado con el texto legal completo de términos y condiciones del servicio, y un botón **"GUARDAR"** (sin botón "Volver", ya que no hay a dónde volver — es la única vista de esta pantalla).

**Contenido observado (resumen, sin reproducir el texto legal completo):** condiciones de pago (tarjeta de crédito/débito Visa/Mastercard exclusivamente, a través de una pasarela de pagos dentro del aplicativo), aclaraciones sobre comisiones bancarias y de cambio de moneda que ICN no cubre, y advertencias sobre posibles cargos adicionales del banco emisor de la tarjeta.

**Sin control de confirmación al guardar** — a diferencia de las acciones destructivas de otros módulos (Eliminar), "Guardar" aquí sobrescribe directamente el texto legal vigente sin un diálogo de confirmación visible (no se probó el guardado real para no alterar el texto legal de producción).

### 14.8 Pantalla: Configuración (`/Configuracion`)

**Nota de ruta:** confirma la inconsistencia ya documentada en el Mapa de módulos: es la única ruta de todo el sistema que empieza con mayúscula (`/Configuracion` en vez de `/configuracion`).

**Pantalla singleton**, con un único bloque **"CONTACTO"** y un único campo: **"Número(s)"** (texto libre, formato observado: `01 304 3018 / +51 973 157 751` — dos números separados por "/"). Botón **"GUARDAR"**.

**Hallazgo:** pese a su nombre genérico "Configuración", esta pantalla gestiona un único dato: el/los número(s) de teléfono de contacto que se muestran públicamente en el sitio web. No contiene ninguna otra opción de configuración del sistema (no hay ajustes de correo, de moneda, de zona horaria, de integración de pagos, etc., visibles desde aquí) — sugiere que otras configuraciones del sistema (si existen) se administran fuera de este backoffice, directamente en base de datos o en variables de entorno del backend.

### 14.9 Reglas de negocio identificadas

| Regla | Evidencia | Pantalla | Acción realizada | Resultado observado |
|---|---|---|---|---|
| La sección "Web" no requiere ningún permiso específico del campo "Modules" del Administrador para ser accedida | Recorrido directo de las 7 pantallas con la cuenta admin@icn.pe (que tiene los 10 permisos de "Apps" marcados) sin encontrar ningún control de acceso adicional visible | `/banners`, `/historias`, `/empresa`, `/testimonios`, `/contacto`, `/terminos-y-condiciones`, `/Configuracion` | Navegación directa a las 7 URLs | **Confirma con evidencia completa el hallazgo S-13** (planteado como hipótesis en el Módulo 4): la sección Web carece de control de acceso por módulo, ya que "Modules" no tiene ninguna opción para estas 7 pantallas |
| El contenido de "Nuestros servicios" (Módulo 11) es independiente del catálogo de negocio "Servicios" (Módulo 6) pese a compartir nombre | Comparación de campos: "Nuestros servicios" tiene Título/Descripción/Imagen de marketing; "Servicios" (Módulo 6) tiene jerarquía Categoría→Servicio→Tipo con precio y materiales | `/empresa` vs. `/servicios/tipos` | Comparación entre módulos | Son dos entidades completamente distintas; no hay sincronización automática entre el catálogo comercial mostrado al público y el catálogo de precios interno |
| Las pantallas singleton (Términos y condiciones, Configuración) no tienen historial de versiones ni confirmación antes de sobrescribir el contenido vigente | Botón "Guardar" único, sin modal de confirmación, en ambas pantallas | `/terminos-y-condiciones`, `/Configuracion` | Observación | Un cambio accidental podría sobrescribir el texto legal o el teléfono de contacto público sin posibilidad de deshacer desde la interfaz |
| El Formulario de contacto es un buzón de solo lectura, sin acción de responder, marcar como leído/atendido, ni eliminar mensajes | Única acción por fila es "Ver detalle"; sin más íconos | `/contacto` | Observación | Sugiere que el seguimiento de estos leads (contactar al prospecto, marcar como gestionado) ocurre fuera de este backoffice (ej. exportando a Excel y gestionando en otra herramienta) |

### 14.10 Casos de uso

**CU-28: Gestionar Banners / Historias / Nuestros servicios / Testimonios (alta, edición, baja)**
- **Actor:** Usuario administrador (cualquiera, sin restricción de permisos específica).
- **Flujo principal:** (1) Accede a la pantalla correspondiente. (2) "+ Añadir [Banner/Historia/Servicio/Testimonio]" o ícono Editar. (3) Completa los campos (imagen y/o texto enriquecido y/o campos adicionales según la pantalla). (4) "Guardar".
- **Flujos alternativos:** Ícono Eliminar (no ejecutado, acción destructiva fuera de alcance).
- **Resultado esperado:** El contenido queda actualizado y visible en el sitio web público (no verificado directamente, ya que el análisis se limitó al backoffice).

**CU-29: Consultar y exportar mensajes del Formulario de contacto**
- **Actor:** Usuario administrador.
- **Flujo principal:** (1) Accede a `/contacto`. (2) Opcionalmente filtra por Fecha/Nombre/Teléfono/Correo. (3) "Buscar", o ícono "Ver detalle" para leer el mensaje completo de un registro, o "Exportar" para descargar un Excel.
- **Resultado esperado:** Lista de leads/prospectos recibidos desde el sitio público, disponible para seguimiento comercial externo.

**CU-30: Editar Términos y condiciones / Configuración de contacto**
- **Actor:** Usuario administrador.
- **Flujo principal:** (1) Accede a la pantalla singleton correspondiente. (2) Edita el texto/campo. (3) "Guardar" (sin confirmación adicional).
- **Resultado esperado:** El nuevo texto legal o número(s) de contacto queda vigente de inmediato para el sitio público.

### 14.11 Bugs y observaciones detectadas

**Bug #8 — La pantalla de edición de "Historias" muestra el título "AÑADIR HISTORIA" en vez de "EDITAR HISTORIA"**
- **Cómo reproducirlo:** Ir a `/historias`, hacer clic en el ícono "Editar" (lápiz) de cualquier fila.
- **Resultado esperado:** El encabezado de la pantalla debería decir "EDITAR HISTORIA", igual que ocurre correctamente en Testimonios ("EDITAR TESTIMONIO") y en Nuestros servicios ("EDITAR SERVICIO").
- **Resultado obtenido:** El encabezado dice **"AÑADIR HISTORIA"** aunque la URL es `/historias/{id}/editar` y el formulario sí precarga correctamente la imagen y el texto existente del registro. Es decir, el guardado probablemente funciona bien (edita el registro correcto), pero el título es un remanente de copiar la pantalla de alta para construir la de edición, sin actualizar el texto visible — mismo patrón exacto que el Bug #5 (Administradores).
- **Impacto:** Bajo-Medio — no afecta la funcionalidad de fondo, pero genera confusión: un administrador podría pensar que está creando un registro nuevo cuando en realidad está editando uno existente.
- **Severidad:** Baja.
- **Prioridad sugerida:** Media (mismo tipo de corrección simple que el Bug #5; se recomienda revisar todas las pantallas de edición del sistema para descartar más casos de este mismo patrón de copiar-pegar sin actualizar títulos).

**Observación de calidad de datos — Posibles registros duplicados en el Formulario de contacto**
- **Evidencia:** en el listado de `/contacto` se observaron al menos dos pares de registros con el mismo nombre de remitente y el mismo número de teléfono, ambos con exactamente la misma fecha (sin poder confirmar si también coincide la hora exacta ni el contenido del mensaje, dato que no se comparó campo por campo para evitar manejar innecesariamente estos datos personales).
- **Hipótesis, no confirmada:** podría deberse a un doble clic del visitante en el botón de envío del formulario público (ausencia de protección/debounce contra doble envío), o a un reintento automático del navegador. No se pudo determinar la causa raíz desde el backoffice.
- **Impacto:** Bajo — no es un riesgo de seguridad, pero genera ruido en el seguimiento comercial de leads (posible doble contacto al mismo prospecto) y podría inflar las métricas de mensajes recibidos.
- **Severidad:** Baja.

**Observación (no confirmada como bug):** ni Banners ni la pantalla de creación de Historias exponen un campo de "orden"/posición o de "estado" (activo/inactivo) — a diferencia de otros catálogos del sistema (Personal, Administradores), no hay forma visible de ocultar temporalmente un banner o una historia sin eliminarlo por completo. Podría ser una limitación real del negocio si se necesitara rotar contenido de temporada.

### 14.12 Hallazgos de seguridad (OWASP) — Sección Web

| # | Hallazgo | Evidencia | Categoría OWASP | Severidad |
|---|---|---|---|---|
| S-18 | El listado de Formulario de contacto expone datos personales de prospectos (nombre, teléfono, correo, mensaje libre) sin ningún control de acceso adicional, y —al ser parte de la sección "Web"— es accesible por cualquier administrador sin importar su configuración de "Modules" (ver confirmación de S-13 en 14.9) | Observación directa de `/contacto` + comparación con el campo "Modules" del Módulo 4 | A01:2021 (Broken Access Control) | **Medio** — agrava el hallazgo S-13 original: no solo es una brecha teórica de control de acceso, sino que expone específicamente datos de contacto de prospectos/leads comerciales a cualquier cuenta administrativa |
| S-19 | Las pantallas singleton "Términos y condiciones" y "Configuración" permiten sobrescribir contenido público (texto legal, teléfono de contacto) con un solo clic en "Guardar", sin modal de confirmación ni registro de auditoría/versión visible | Observación directa de ambas pantallas | A04:2021 (Insecure Design) — ausencia de controles de integridad para cambios de alto impacto público | **Bajo-Medio** — el impacto es reputacional/legal más que técnico (ej. un cambio accidental al texto de términos y condiciones podría quedar publicado sin que nadie lo note de inmediato) |
| S-20 | El editor de texto enriquecido (WYSIWYG) usado en Historias, Nuestros servicios, Testimonios y Términos y condiciones no fue probado para inyección de HTML/JavaScript en el campo de contenido (no se intentó por ser una prueba activa que podría alterar contenido público de producción) | Observación de la barra de herramientas del editor (incluye botón de inserción de código `</>` y HTML) | A03:2021 (Injection) / XSS almacenado potencial | **Hipótesis — no probada, requeriría autorización explícita antes de intentarlo, ya que el contenido se publicaría en el sitio web real** |

---

## 15. Modelo de datos (acumulativo)

> Esta sección se irá completando a medida que se analice cada módulo. Los nombres de entidades son hipótesis basadas en las pantallas observadas, no en el esquema real de base de datos.

### Entidad: Sesión / Token (módulo Autenticación)
- `token` (JWT, Bearer)
- `refresh_token`
- `module_access` (lista/objeto de permisos por módulo — estructura exacta aún no confirmada)

### Entidad: Cliente (módulo Usuarios → Clientes)

Campos comunes:
- `id` (numérico, visible en la URL de edición, ej. `/usuarios/clientes/278/editar`)
- `tipo` (enum: `Empresa` | `Persona Natural`) — inmutable tras creación
- `correo_electronico` (obligatorio)
- `contraseña` (opcional en el alta desde backoffice — hipótesis)
- `celular` (obligatorio, sin formato validado de forma consistente)
- `telefono` (opcional para Empresa, obligatorio para Persona Natural)
- `direccion` (obligatorio)
- `referencia` (opcional)
- `latitud`, `longitud` (obligatorios — geolocalización)
- `fecha_registro`
- `origen` (enum: `App` | `Web`)

Campos específicos si `tipo = Empresa`:
- `ruc`, `razon_social`
- Representante legal: `nombres`, `apellidos`
- Encargado: `nombre_encargado`, `apellido_encargado`

Campos específicos si `tipo = Persona Natural`:
- `tipo_documento` (enum: `DNI` | `Pasaporte`)
- `numero_documento`
- `nombres`, `apellidos`
- `genero` (enum: `Masculino` | `Femenino`)
- `fecha_nacimiento`

**Relación detectada:** Cliente 1---N Orden de Servicio (confirmado por el enlace "Mis Servicios" → `/ordenes-de-servicio?client_id={id}`).

### Entidad: Personal (módulo Usuarios → Personal)

Campos:
- `id` (numérico, ej. `/usuarios/personal/294/editar`)
- `profesion` (enum: `Técnico` | `Enfermera`)
- `tipo_documento` (enum: `DNI` | `Pasaporte`)
- `numero_documento`, `nombres`, `apellidos`
- `direccion`, `referencia`
- `genero` (enum: `Masculino` | `Femenino`)
- `fecha_nacimiento`
- `celular`, `correo_electronico`, `contraseña` (opcional — hipótesis)
- `banco_cuenta_sueldo`, `numero_cuenta_sueldo`, `numero_cuenta_interbancaria` (CCI)
- `experiencia_laboral`, `estudios`, `cv` (archivo adjunto)
- `niveles` (conjunto de: `Nivel 1` | `Nivel 2` | `Nivel 3`)
- `activo` (booleano — baja lógica)
- `origen` (enum: `App` | `Web` — hipótesis)

Sub-entidades relacionadas:
- **Disponibilidad/Jornada:** `personal_id`, `fecha`, `turno` (enum: Mañana/Tarde/Noche/Mañana-Tarde/Mañana-Tarde-Noche/Tarde-Noche/Noche-Mañana/No Disponible), `cliente_id` (la jornada asigna un trabajador a un cliente en una fecha/turno).
- **Configuración de tarifas:** `personal_id`, `precio_por_hora`, `porcentaje_domingo`, `costo_por_jornada`, y una lista de `precio_por_procedimiento` (uno por cada tipo de procedimiento de enfermería).
- **Planilla (nómina calculada, no una tabla de captura directa):** por `personal_id` y mes: `jornadas`, `jornadas_domingos`, `jornadas_feriados`, `procedimientos`, `jornadas_extra`, `jornadas_descuentos`, `neto_a_pagar`.

**Relaciones detectadas:**
- Personal 1---N Orden de Servicio (vía "Mis Servicios" y el campo "Personal Asignado" visto en Órdenes de Servicio).
- Personal 1---N Jornada, y Jornada N---1 Cliente (una jornada conecta a un trabajador con un cliente en una fecha/turno).
- Personal 1---1 Configuración de tarifas (por hora, por jornada, por procedimiento, % domingo).
- Planilla depende de Jornadas + Feriados (para determinar sobretasas) + Procedimientos — **relación cruzada con el módulo Feriados, pendiente de confirmar en detalle**.

### Entidad: Administrador (módulo Usuarios → Administradores)

Campos:
- `id` (numérico, ej. `/usuarios/admin/1/editar`)
- `nombres`, `apellidos`, `correo_electronico`
- `contraseña` (opcional en edición — mismo patrón que Cliente/Personal)
- `modules` (array de permisos, valores posibles: `administradores`, `clientes`, `personal`, `servicios`, `reportes`, `sustancias`, `materiales`, `ordenes de servicio`, `feriados`, `notificaciones`)
- `activo` (booleano — baja lógica)

**Relación detectada:** `modules` de Administrador ⇄ `module_access` guardado en `localStorage` tras el login (confirma la hipótesis planteada en el Módulo 1).

### Entidad: Orden de Servicio (módulo Órdenes de Servicio)

Campos:
- `id`/`numero_orden` (ej. `/ordenes-de-servicio/1211/ver`)
- `fecha_registro`, `total` (S/), `tipo_voucher` (ej. "Boleta"), `origen` (enum: `App` | `Web`)
- `direccion` (lugar de atención)
- `estado` (enum: `Asignado` | `Cancelado` | `Completado` | `Pendiente` | `Pendiente Asignar Manualmente` | `Rechazado`)
- Datos del paciente (posiblemente distinto del Cliente que origina la orden — ver 8.3): `nombres`, `correo_electronico`, `tipo_documento`, `numero_documento`, `celular`
- `categoria_servicio`, `servicio`, `tipo_servicio`, `nivel` (1/2/3)

### Sub-entidad: Cita (dentro de "Citas Generadas")
- `orden_id`
- `fecha_hora_atencion`, `tipo_servicio`, `precio`
- `estado` (propio de la cita, ej. "Asignado" — distinto del estado general de la orden)
- `personal_asignado_id`
- `fecha_hora_entrada`, `fecha_hora_salida` (check-in/check-out real del personal)
- `calificacion_experiencia` (calificación del cliente/paciente sobre esa cita específica)

**Relaciones detectadas:**
- Cliente 1---N Orden de Servicio (ya documentado en la entidad Cliente).
- Orden de Servicio 1---N Cita.
- Cita N---1 Personal (vía `personal_asignado_id`), y esta asignación es la que alimenta la Planilla del Personal (Jornadas, Procedimientos).
- Orden de Servicio N---1 Servicio/Categoría de Servicio/Nivel (del módulo Servicios — ya analizado en el Módulo 6).

### Entidad: Categoría de Servicio (módulo Servicios)
- `nombre` (2 valores observados: "Procedimientos de enfermería", "Lic. en Enfermería o Técnico de Enfermería")

### Entidad: Servicio (módulo Servicios)
- `nombre` (6 valores: Colocación de sondas, Endovenosos, Intramusculares, Lic. en Enfermería, Otros, Personal técnico de Enfermería)
- `categoria_servicio_id` (relación N---1 con Categoría de Servicio)

### Entidad: Tipo de Servicio (módulo Servicios)
- `id` (ej. `/servicios/tipos/2/editar`)
- `nombre` (ej. "Canalización"), `descripcion`
- `precio` (puede quedar sin definir, mostrado como "-")
- `profesion` (enum: `Enfermera` | `Técnico`)
- `nivel` (enum: `Nivel 1` | `Nivel 2` | `Nivel 3`)
- `porcentaje_adicional_domingo`
- `necesita_material` (booleano), `necesita_sustancia` (booleano)
- `servicio_id` (relación N---1 con Servicio, y transitivamente con Categoría de Servicio)

**Relaciones detectadas:**
- Categoría de Servicio 1---N Servicio 1---N Tipo de Servicio (jerarquía de 3 niveles).
- Tipo de Servicio N---N Material ("Materiales Necesarios" — tabla intermedia tipo bill-of-materials, aparentemente solo de referencia/checklist, sin control de stock — ver entidad Material y su corrección en Módulo 7).
- Tipo de Servicio N---N Sustancia (hipótesis, por la existencia de la casilla "Necesita Sustancia", no confirmada con un ejemplo real).
- Orden de Servicio / Cita usa Tipo de Servicio (por nombre, ej. "Servicio Avanzado", "Canalización") para determinar precio y nivel.

### Entidad: Sustancia (módulo Sustancias)
- `id`, `nombre` (categoría genérica, ej. "Analgésicos")
- `precio_por_aplicacion`

### Entidad: Material (módulo Materiales)
- `id`, `nombre` (sin precio, sin cantidad/stock — ver corrección de hipótesis en 10.4)

### Entidad: Feriado — versión "Jornadas" (módulo Feriados)
- `id`, `fecha`, `nombre`, `porcentaje` (único), `turno`

### Entidad: Feriado — versión "Servicios" (módulo Feriados)
- `id`, `fecha`, `nombre`, `porcentaje_cliente`, `porcentaje_personal`, `turno`
- **Nota:** esta y la entidad anterior probablemente deberían ser una sola tabla en un diseño ideal; en el sistema actual conviven como dos catálogos independientes (ver Bug #7).

### Entidad: Notificación (módulo Notificaciones)
- `id` (no confirmado en URL, no se abrió detalle individual)
- `titulo`, `mensaje`
- `tipo` (enum de 13 valores no-"Todos": `Nueva Orden` | `Cancelación de orden` | `Clientes` | `Enfermeras/Técnicos` | `Notificación de asignamiento de servicio manual` | `Notificación de inicio de jornada del personal` | `Notificación de termino de jornada del personal` | `Nuevo Servicio` | `Recordatorio del servicio para el cliente` | `Recordatorio del servicio para el personal` | `Servicio Aprobado` | `Servicio Finalizado` | `Todos los usuarios`) — **nota:** este campo mezcla segmento de audiencia (para notificaciones manuales) y categoría de evento (para notificaciones automáticas), ver 13.3
- `fecha`
- `origen` (enum: `Sistema` | `Web`)

**Relaciones detectadas (hipótesis por coincidencia de nombre, no confirmadas con evidencia de backend):**
- Notificación (Tipo = `Nueva Orden` / `Cancelación de orden` / `Servicio Aprobado` / `Servicio Finalizado` / `Notificación de asignamiento de servicio manual`) N---1 Orden de Servicio, generada automáticamente ante cambios de estado del ciclo de vida documentado en el Módulo 5.
- Notificación (Origen = `Web`, Tipo = `Clientes`/`Enfermeras-Técnicos`/`Todos los usuarios`) creada manualmente por un Administrador, sin destinatario individual (broadcast por segmento).

### Entidad: Banner (módulo Web → Banners)
- `id`, `imagen` (archivo)
- Sin título, sin enlace, sin orden/posición, sin estado activo/inactivo (ver observación 14.11)

### Entidad: Historia (módulo Web → Historias)
- `id`, `imagen` (archivo), `descripcion` (HTML enriquecido)

### Entidad: Servicio Web / contenido (módulo Web → Nuestros servicios, ruta `/empresa`)
- `id`, `titulo`, `descripcion` (HTML enriquecido, con listas), `imagen` (archivo)
- **Nota:** entidad independiente de "Tipo de Servicio"/"Servicio" del Módulo 6 (catálogo de negocio); solo comparten nombre por convención de UI, no hay relación de datos entre ambas — ver 14.4 y 14.9

### Entidad: Testimonio (módulo Web → Testimonios)
- `id`, `nombre`, `cargo`, `empresa`, `contenido` (HTML enriquecido), `imagen` (archivo)

### Entidad: Mensaje de Contacto (módulo Web → Formulario de contacto)
- `id` (no confirmado en URL, sin detalle individual con id visible), `fecha`, `nombre`, `telefono`, `correo`, `mensaje` (texto libre)
- **Nota:** entidad de solo lectura desde el backoffice; se origina en el formulario público del sitio web, sin acción de alta/edición/eliminación disponible para el administrador

### Entidad: Términos y Condiciones (módulo Web → Términos y condiciones)
- Registro único (singleton): `contenido` (HTML enriquecido)

### Entidad: Configuración — Contacto (módulo Web → Configuración)
- Registro único (singleton): `numeros_contacto` (texto libre, ej. `"01 304 3018 / +51 973 157 751"`)

---

## Pendiente / Próximos pasos

Este documento se irá actualizando módulo por módulo.

- Confirmar URL exacta del endpoint de login (`POST` a `api.icn.pe`) y su payload/response completo.
- Analizar flujo "Olvidé mi contraseña" (sin ejecutarlo activamente hasta indicación expresa).
- **Confirmar si el backend valida realmente el arreglo `modules`/`module_access` en cada request de la API, o si solo el frontend oculta el menú (hallazgo S-15, el más crítico pendiente).** Requeriría crear una cuenta de administrador con permisos restringidos — pendiente de autorización explícita antes de ejecutar esta prueba.
- Confirmar si la sección "Web" realmente carece de control de permisos por módulo (hallazgo S-13), idealmente con la misma prueba anterior.
- Confirmar comportamiento exacto de "Eliminar cliente"/"Eliminar personal"/"Eliminar administrador" (soft/hard delete) — pendiente de autorización explícita antes de probarlo, dado que es una acción destructiva.
- Confirmar si el alta de cliente/personal/administrador sin contraseña es intencional o un campo mal configurado.
- Confirmar la ruta exacta de alta "Añadir Personal" en el módulo Personal (no se completó un alta real para no crear datos de prueba en producción).
- ~~Confirmar la relación exacta entre el módulo Feriados y el cálculo de sobretasas en la Planilla del Personal.~~ **Parcialmente resuelto en el Módulo 9:** existen dos catálogos de feriados (Jornadas y Servicios) con recargos porcentuales; queda pendiente confirmar cuál de los dos alimenta realmente la línea "Jornadas días feriados" de la Planilla (hipótesis: la de "Servicios", por tener el campo "Porcentaje personal" que correspondería al pago del trabajador).
- Revisar el detalle de las líneas de Planilla (íconos de lupa no explorados) para documentar el desglose exacto de cada concepto.
- Evaluar con el cliente si conviene desactivar/eliminar las cuentas de prueba detectadas en producción (Cliente "Cliente Prueba", Administrador "Prueba"/qa@qa.com).
- **Determinar la regla exacta que habilita "Cambiar estado"/"Cancelar" por fila en Órdenes de Servicio** (dos hipótesis ya descartadas con evidencia, ver 8.6). No ejecutar "OK" en ningún modal de estas acciones sin autorización explícita, ya que modificaría datos reales de producción.
- Confirmar si "Cambiar estado" y "Cancelar" ejecutan la misma acción en el backend o si son funcionalmente distintos (Bug #6).
- Confirmar la relación exacta entre "Datos del Paciente" y la entidad Cliente en una Orden de Servicio (¿puede un cliente pedir servicios para terceros?).
- **Determinar cuál de los dos porcentajes de recargo de domingo prevalece en el cálculo real de la Planilla:** el definido a nivel de Tipo de Servicio (ej. 50%) o el definido individualmente por trabajador en Personal → Configuraciones (ej. 15% observado para un caso). Ambos coexisten en el sistema y no se identificó cuál se aplica.
- Confirmar si "Canalización y administración" y "Administración" (Tipos de Servicio sin precio configurado) es intencional o una configuración incompleta.
- Confirmar si el catálogo de Categorías/Servicios/Tipos de Servicio realmente no admite altas/bajas desde el backoffice, o si esa función existe en una pantalla no descubierta.
- Confirmar si "Necesita Sustancia" en Tipos de Servicio efectivamente vincula con el módulo Sustancias, con un ejemplo real (no se encontró ningún Tipo de Servicio con esa casilla marcada en esta pasada).
- Confirmar si existe algún módulo de control de stock/inventario para Materiales no descubierto en el sitemap (la hipótesis actual es que NO existe control de stock, solo un catálogo de referencia).
- Confirmar si los materiales con prefijos "01"/"02" (ej. Cloruro de Sodio, Jeringa) son duplicados de datos o tienen un significado de negocio distinto.
- **Confirmar con el equipo de desarrollo si `/feriados/jornadas` y `/feriados/servicios` son intencionalmente dos catálogos distintos o si es un bug de duplicación (Bug #7, severidad alta).**
- ~~Analizar los módulos Notificaciones y la sección Web completa (Banners, Historias, Testimonios, Contacto, Términos, Configuración), aún pendientes.~~ **Notificaciones resuelto en v1.10. Sección Web resuelta en v1.11.** ✅ **Todos los módulos del sitemap confirmado (sección "Apps" + sección "Web") han sido analizados.**
- Confirmar el mecanismo real de entrega de una notificación manual (push notification, correo electrónico, o solo listado in-app) — no se pudo determinar desde el backoffice sin enviar una notificación real (Módulo 10).
- Confirmar si "Notificación de asignamiento de servicio manual" se dispara efectivamente cuando una Orden de Servicio pasa al estado "Pendiente Asignar Manualmente" (hipótesis por coincidencia de nombre, Módulo 10 vs. Módulo 5).
- Confirmar si existe validación/sanitización del campo "Mensaje" en Crear Notificación (riesgo teórico de XSS si se renderiza sin escapar en la app/web del cliente — no probado, requeriría enviar una notificación real).
- Corregir el título de la pantalla de edición de Historias ("AÑADIR HISTORIA" → "EDITAR HISTORIA", Bug #8) y revisar si existen más pantallas con el mismo patrón de copiar-pegar sin actualizar textos (ya visto también en Bug #5, Administradores).
- Confirmar el significado exacto de la sigla "ICN" y su relación con el nombre comercial "Intensive Home Care" usado en los testimonios (Módulo 11).
- Confirmar la causa raíz de los registros aparentemente duplicados en el Formulario de contacto (¿doble clic del usuario, reintento de red, o ausencia de protección anti-duplicado en el formulario público?).
- Confirmar si existen otras configuraciones del sistema fuera de "Número(s) de contacto" en la pantalla `/Configuracion`, o si efectivamente es la única opción disponible desde el backoffice.
- (Prueba activa, requiere autorización explícita) Confirmar si el editor de texto enriquecido (Historias/Nuestros servicios/Testimonios/Términos y condiciones) sanitiza HTML/JavaScript insertado vía el botón de código, para descartar XSS almacenado (S-20).

## Cierre de la fase de reingeniería inversa módulo por módulo

Con la sección Web (Módulo 11) queda completo el recorrido de **todas** las pantallas confirmadas en el mapa de módulos (sección 2): 10 módulos de "Apps" + 7 pantallas de "Web". El documento cubre, para cada uno: descripción funcional, reglas de negocio con evidencia, casos de uso, bugs (8 en total: #1 a #8), hallazgos de seguridad OWASP (20 en total: S-01 a S-20) y un modelo de datos acumulativo con más de 20 entidades.

**Lo que todavía NO se ha consolidado en un entregable separado (pendiente de definir contigo cómo proceder):**
- Un resumen ejecutivo único de bugs y hallazgos de seguridad (tabla maestra con severidad/prioridad, hoy están distribuidos por módulo).
- Diagramas formales (ej. diagrama entidad-relación visual, diagrama de flujo del ciclo de vida de la Orden de Servicio, mapa de arquitectura) — hasta ahora todo el modelo de datos y los flujos están documentados en texto/tablas, no en diagramas gráficos.
- Un análisis de UX/UI consolidado (hoy las observaciones de UX están dispersas dentro de cada módulo).
- Una hoja de ruta técnica (roadmap) priorizada con recomendaciones de corrección para el equipo de desarrollo.
- Las pruebas activas pendientes de autorización explícita (S-15: validación de `modules` en backend; S-20: XSS en el editor WYSIWYG; comportamiento real de "Eliminar" en varios módulos).

**Quedo a la espera de tu confirmación sobre cómo continuar:** ¿preparo alguno de estos entregables de cierre (resumen ejecutivo de bugs/seguridad, diagramas, roadmap técnico), autorizas alguna de las pruebas activas pendientes, o el documento actual módulo por módulo cubre lo que necesitas por ahora?