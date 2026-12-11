# HealthTrace

Sistema web de **historia clínica y prescripción digital**. El médico registra entradas clínicas y prescripciones; el paciente consulta su historial y genera un **código QR** temporal; la farmacia escanea el QR, ve solo lo necesario para entregar y registra la dispensación.

Proyecto individual de formación (analista y desarrollador full-stack: Jerónimo Salinas). Este README es el punto de partida para cualquier persona **o sesión de IA** que trabaje en el repositorio: explica qué se construye, con qué y cómo.

---

## 1. Fuentes de verdad

| Qué | Dónde |
|---|---|
| Documentación completa (requerimientos, casos de uso, diseño, API, pruebas, planificación, manuales) | Notion: [HealthTrace – Sistema de Historia Clínica y Prescripción Digital](https://app.notion.com/p/3f3906475f138006809cc26d9a3fe830) |
| Diseño técnico (módulos, capas, modelo de datos, endpoints, seguridad) | Notion, página **05. Diseño del Sistema** |
| Casos de prueba (PR-01 a PR-43) | Notion, página **07. Pruebas** |
| Diagramas (C4, capas, secuencias, MER, estados, escenarios de calidad) | Carpeta `../Docs/` (fuera de este repositorio) y Notion, página **10. Diagramas** |

Si el código y la documentación no coinciden, **pregunta** cuál manda antes de cambiar cualquiera de los dos. Cuando se cambie una convención, se actualizan también Notion y los diagramas.

---

## 2. Alcance

**Roles:** Administrador, Médico, Paciente, Empleado de Farmacia.

**Reglas de negocio:**

| ID | Regla |
|---|---|
| RN-01 | Las entradas clínicas son **inmutables**: no se editan ni se borran (un trigger de PostgreSQL lo impide). Un error se corrige con una nueva entrada que referencia a la anterior. |
| RN-02 | Cada rol ve solo lo suyo. La farmacia nunca ve el historial ni el diagnóstico; el administrador no lee datos clínicos. |
| RN-03 | Una prescripción se dispensa **una sola vez**. |
| RN-04 | Una prescripción vence a los **30 días**; cada QR vence a los **15 minutos** y es de un solo uso. |

**Fuera de alcance:** citas, facturación, aseguradoras, laboratorio, apps móviles nativas.

---

## 3. Stack

| Capa | Tecnología |
|---|---|
| Arquitectura | Desacoplada: la SPA consume la API REST (JSON) |
| Backend | Java 27, Spring Boot 4.2, Gradle (Kotlin DSL) |
| Persistencia | PostgreSQL, Spring Data JPA (Hibernate), migraciones Flyway |
| Seguridad | Spring Security con **OAuth2 Resource Server** (JWT HS256), BCrypt, Bean Validation |
| Pruebas backend | JUnit 5, Mockito, MockMvc, **Testcontainers** (requiere Docker) |
| Frontend | React 19, Vite, TypeScript, pnpm, **Tailwind CSS 4** y **React Router**. **motion** (animaciones) y **react-qr-code**. API con `fetch` nativo, centralizado en `src/api/` (un archivo por módulo del backend; `cliente.ts` es el único que llama a `fetch`); sesión (`token` + `usuario`) en `localStorage`, leída con el hook propio `useContext` de `src/sesion.tsx` |
| Despliegue (propuesta) | Frontend en Vercel; API como contenedor Docker en Render con PostgreSQL. No definitivo. |

---

## 4. Estructura del repositorio

```
App/                     ← este repositorio
├── Backend/             API REST (Spring Boot)
├── Frontend/            SPA (React + Vite)
└── README.md
../Docs/                 diagramas y modelo de datos (fuera de Git)
```

---

## 5. Backend: monolito modular

Un solo proyecto y un solo despliegue, dividido en **módulos por funcionalidad**. Cada módulo es un paquete con sus propias capas y es dueño de sus tablas.

```
Backend/src/
├── main/
│   ├── java/com/healthtrace/
│   │   ├── BackendApplication.java   ← debe quedar en la raíz del paquete
│   │   ├── auth/            login y emisión del JWT
│   │   ├── usuarios/        usuarios, perfiles (paciente, médico, empleado), farmacias, catálogos
│   │   ├── historia/        entradas clínicas
│   │   ├── prescripciones/  prescripciones, ítems, medicamentos
│   │   ├── dispensacion/    tokens QR, validación y entrega
│   │   ├── auditoria/       registro de acciones (escucha eventos)
│   │   └── shared/
│   │       ├── security/    SecurityConfig (Resource Server, JwtEncoder/Decoder, BCrypt)
│   │       ├── exception/   GlobalExceptionHandler y excepciones propias
│   │       └── event/       AccionAuditada
│   └── resources/
│       ├── application.yaml
│       └── db/migration/    V1__esquema.sql, V2__trigger_inmutabilidad.sql, V3__datos_iniciales.sql
└── test/java/com/healthtrace/   pruebas organizadas por módulo
```

Dentro de cada módulo cada capa tiene su subcarpeta (`auth` no tiene `entity/` ni `repository/` porque no tiene tablas):

```
historia/
├── controller/   EntradaController
├── service/      EntradaService
├── repository/   EntradaRepository
├── entity/       EntradaClinicaEntity (y los enum del módulo)
└── dto/
    ├── request/  EntradaRequest
    └── response/ EntradaResponse
```

### Capas de cada módulo

| Capa | Hace | No hace |
|---|---|---|
| Controller (`@RestController`) | Endpoints, `@Valid`, `@PreAuthorize` por rol, devuelve DTO y código HTTP | Reglas de negocio ni acceso a BD |
| Service (`@Service`) | Lógica y reglas RN, `@Transactional`, llama a repositorios y a Services de otros módulos | Conocer HTTP |
| Repository (Spring Data JPA) | Consultas | Reglas de negocio |
| Entity (`@Entity`) | Representa una tabla | Lógica, consultas, salir de su módulo |

### Reglas entre módulos

- Un módulo solo usa el **Service** público de otro, nunca su Repository ni sus entidades.
- Las referencias a datos de otro módulo se guardan **por id (UUID)**, sin `@ManyToOne` entre módulos (las llaves foráneas sí existen en la BD).
- Dependencias en un solo sentido, sin ciclos: `dispensacion → prescripciones → historia → usuarios ← auth`.
- La auditoría no se llama directamente: los Services publican `AccionAuditada` y el módulo `auditoria` la escucha con `@EventListener` dentro de la misma transacción.

### Convenciones

- **Idioma:** dominio en español (`EntradaClinicaEntity`, `registrar`, `pacienteId`); palabras técnicas del framework en inglés (`Controller`, `Service`, `Repository`).
- **Entidades:** sufijo `Entity` y tabla explícita: `@Table(name = "usuarios")`.
- **Perfiles de usuario:** todos tienen fila en `usuarios`; paciente, médico y empleado de farmacia tienen además fila en su tabla con el **mismo id**, mapeada con `@OneToOne` + `@MapsId` (composición, no herencia). El administrador solo existe en `usuarios`.
- **DTO:** `record` de Java, sufijos `Request` / `Response`. Las entidades nunca salen por la API.
- **Esquema:** lo crea **Flyway**; Hibernate solo valida (`spring.jpa.hibernate.ddl-auto: validate`). Una migración aplicada **nunca se edita**: los cambios van en una nueva (`V4__…`).
- **Rol y estado:** columnas `varchar` en la BD; en Java son `enum` (`RolUsuario`, `EstadoPrescripcion`) con `@Enumerated(EnumType.STRING)`, que limita los valores.
- **Seguridad:** solo `POST /api/v1/auth/login` es pública. El JWT lleva `sub` (id del usuario), `rol`, `iat`, `exp`; un `JwtAuthenticationConverter` convierte `rol` en `ROLE_*`. El id del usuario se toma del token (`@AuthenticationPrincipal Jwt`), nunca de la URL.
- **QR:** token aleatorio con `SecureRandom`; en BD solo se guarda su hash SHA-256.
- **Dispensación:** transacción con bloqueo pesimista (`@Lock(PESSIMISTIC_WRITE)`) y `UNIQUE` como última defensa.
- **Errores:** `GlobalExceptionHandler` responde 400, 401, 403, 404, 409 y 410 con un JSON único: el `ProblemDetail` de Spring (`type`, `title`, `status`, `detail`, `instance`). Los Services lanzan `RecursoNoEncontradoException` (404), `ConflictoException` (409) o `DatosInvalidosException` (400).

API base: `http://localhost:8080/api/v1`. La lista completa de endpoints, con el módulo dueño de cada uno, está en la página 05 de Notion.

---

## 6. Configuración y secretos

Spring lee `Backend/.env` gracias a esta línea de `application.yaml`:

```yaml
spring:
  config:
    import: optional:file:.env[.properties]
```

`Backend/.env` **no se sube a Git** (está en `.gitignore`). Para crearlo, copia `Backend/.env.example` como `.env` y llena los valores. Por ahora se usan `SPRING_DATASOURCE_*`, `JWT_SECRET`, `JWT_EXPIRACION` (por defecto `8h`) y `CORS_ORIGIN` (por defecto `http://localhost:5173`); las de vigencias se agregan con su módulo. Las pruebas usan el perfil `test` (`src/test/resources/application-test.yaml`), con su propio `JWT_SECRET`. Variables:

| Variable | Ejemplo |
|---|---|
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://localhost:5432/healthtrace_db` |
| `SPRING_DATASOURCE_USERNAME` | `healthtrace` |
| `SPRING_DATASOURCE_PASSWORD` | (secreta) |
| `JWT_SECRET` | salida de `openssl rand -hex 48` |
| `JWT_EXPIRACION` | `8h` |
| `PRESCRIPCION_VIGENCIA_DIAS` | `30` |
| `QR_VIGENCIA_MINUTOS` | `15` |
| `CORS_ORIGIN` | `http://localhost:5173` |

Frontend: `VITE_API_URL=http://localhost:8080/api/v1`.

Nunca se escriben secretos en `application.yaml`, en el código ni en los logs. Las contraseñas de los usuarios solo se guardan como hash BCrypt.

---

## 7. Comandos

| Acción | Comando |
|---|---|
| Ejecutar la API | `cd Backend && ./gradlew bootRun` |
| Pruebas (Docker encendido) | `cd Backend && ./gradlew test` |
| Compilar sin pruebas | `cd Backend && ./gradlew build -x test` |
| Generar el JAR | `cd Backend && ./gradlew clean bootJar` |
| Ejecutar el frontend | `cd Frontend && pnpm install && pnpm dev` |
| Build del frontend | `cd Frontend && pnpm build` |

---

## 8. Flujo de Git

- Ramas: `master` (estable), `develop` (integración), `feature/<nombre>` por funcionalidad, que se une a `develop` al terminar. Después de fusionarla, la rama `feature/<nombre>` se borra.
- **Todo el trabajo se hace en una subrama `feature/<nombre>`** creada desde `develop`. Nunca se hacen commits directamente en `master` ni en `develop`.
- Commits con **Conventional Commits en español**: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`. Ejemplo: `feat(usuarios): crea entidades y repositorios`.
- **Ningún commit lleva co-autor:** sin líneas `Co-Authored-By` ni firmas de herramientas o de IA en el mensaje.
- Remoto: GitHub (`origin`).

---

## 9. Cómo trabaja la IA en este proyecto

- **Escribe el código y explica** las decisiones importantes de Java y Spring: el desarrollador está aprendiendo Java para un contrato de aprendizaje, así que cada paso nuevo debe dejar claro el porqué.
- **No inventa:** si algo no está definido aquí ni en Notion, pregunta y se decide entre los dos. Después se documenta.
- **No instala** librerías nuevas sin preguntar.
- **Hace commit** en la subrama `feature/<nombre>` cada vez que termina algo importante, sin esperar a que se lo pidan, y escribe el mensaje **sin co-autor** (ver sección 8). **Pregunta antes** de fusionar en otra rama (`develop`, `master`) y antes de hacer push.
- Respeta la estructura de módulos, las capas y las convenciones de este README.
- Si cambia una convención o un dato del diseño, actualiza este README, la página de Notion afectada y, si aplica, los diagramas de `../Docs/`.
- Comunicación en español.

---

## 10. Estado actual

- [x] Documentación de análisis y diseño (Notion y `../Docs/`).
- [x] Proyecto Spring Boot generado (Gradle Kotlin, Java 27) con sus dependencias.
- [x] Proyecto React + Vite + TypeScript generado.
- [x] Esquema completo en `V1__esquema.sql` (14 tablas), con las entidades y repositorios de todos los módulos.
- [x] Módulo `usuarios`: Services, Controllers y DTO, con `GlobalExceptionHandler` y `SecurityConfig` mínimo (`PasswordEncoder` y `@EnableMethodSecurity`).
- [x] Módulo `auth`: `POST /api/v1/auth/login` entrega el JWT; `SecurityConfig` completo (sin sesión, Resource Server, `rol` → `ROLE_*`, CORS).
- [x] Módulo `auditoria`: `AuditoriaListener` guarda cada `AccionAuditada`; `GET /api/v1/auditoria` (solo admin) con filtros `usuarioId`, `accion`, `desde` y `hasta`. Acciones registradas: `LOGIN`, `LOGIN_FALLIDO`, `CREAR_USUARIO`, `ACTUALIZAR_USUARIO`, `ACTIVAR_USUARIO` y `DESACTIVAR_USUARIO`.
- [x] Módulo `historia`: `POST` y `GET /api/v1/pacientes/{id}/entradas` (médico) y `GET /api/v1/me/entradas` (paciente), la más reciente primero. Migración `V2` con el trigger de inmutabilidad. Las correcciones apuntan a una entrada del mismo paciente. Publica `CREAR_ENTRADA` en la auditoría (solo ids).
- [x] Módulo `prescripciones`: `GET /medicamentos?q=` y `POST /prescripciones` (médico), `GET /me/prescripciones` (paciente). Vence a los `PRESCRIPCION_VIGENCIA_DIAS` (30); "vencida" se calcula. Ofrece a `dispensacion` las verificaciones del QR (403/409/410), los datos para farmacia (solo medicamento, dosis y cantidad) y `marcarDispensada` con bloqueo pesimista.
- [x] Módulo `dispensacion`: `POST /prescripciones/{id}/qr` (paciente) devuelve `{ token, expiraEn }`; en la BD solo queda el hash SHA-256 y generar uno nuevo anula los anteriores. `POST /qr/validar` y `POST /dispensaciones` (farmacia): solo ven medicamento, dosis y cantidad; bloqueo pesimista para dispensar una sola vez. Vigencia del QR: `QR_VIGENCIA_MINUTOS` (15).
- [x] Migración `V3` (datos iniciales, página 07): tipos de documento, especialidades, 10 medicamentos, "Farmacia Central" y 8 usuarios. No duplica datos que ya existan.

  | Rol | Correos | Contraseña |
  | --- | --- | --- |
  | admin | admin@healthtrace.com | Admin1234 |
  | medico | medico@ y medico2@healthtrace.com | Medico1234 |
  | paciente | paciente@, paciente2@ y paciente3@healthtrace.com | Paciente1234 |
  | farmacia | farmacia@ y farmacia2@healthtrace.com | Farmacia1234 |

  Son solo para desarrollo y pruebas.
- [x] Frontend: Tailwind y React Router instalados; login e inicio (nombre y rol del usuario) con la identidad visual de `../Docs/LogoHealthTrace.jpeg`. Diseño documentado en `DESIGN.md` y `PRODUCT.md`.
- [x] Frontend: pantallas por rol (médico: pacientes, historia y recetas; paciente: historial y recetas con QR; farmacia: validar y entregar; admin: usuarios y auditoría). Rutas en `src/rutas.tsx`, layout en `src/layouts/`, componentes en `src/components/` y `src/components/ui/`.

### Aún sin definir (preguntar antes de decidir)

- Plataforma de despliegue definitiva.
