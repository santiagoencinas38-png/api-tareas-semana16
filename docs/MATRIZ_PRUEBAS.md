# Matriz de pruebas funcionales y de seguridad

| Caso | Preparación / petición | Resultado esperado |
|---|---|---|
| Registro válido | POST `/auth/registro` con email y contraseña de 12+ caracteres | 201; usuario sin `passwordHash` y con rol `USUARIO` |
| Registro no permite rol | POST `/auth/registro` incluyendo `rolId` | 400 por propiedad no permitida |
| Email duplicado | Registrar el mismo email en mayúsculas/minúsculas | 409 |
| Contraseña corta | Registrar con menos de 12 caracteres | 400 |
| Login válido | POST `/auth/login` con credenciales correctas | 200 y JWT |
| Login incorrecto | Contraseña incorrecta o usuario inexistente | 401 con mensaje genérico |
| Categorías sin token | GET `/categorias` sin Authorization | 401 |
| Usuario consulta categorías | GET `/categorias` con token de `USUARIO` | 200 |
| Usuario intenta crear categoría | POST `/categorias` con token de `USUARIO` | 403 |
| Administrador crea categoría | POST `/categorias` con token de `ADMIN` | 201 |
| Administrador actualiza categoría | PATCH/PUT `/categorias/:id` con token de `ADMIN` | 200 |
| Administrador elimina categoría | DELETE `/categorias/:id` con token de `ADMIN` | 200 |
| Usuario sin permiso | Llamar una ruta administrativa con token válido de `USUARIO` | 403 |
| Permiso actualizado | Cambiar `RolPermiso` y repetir petición con el mismo token | El resultado refleja el permiso actual en DB |
| Listado de tareas sin token | GET `/tareas` sin Authorization | 401 |
| Token inválido | GET `/tareas` con token alterado | 401 |
| Crear tarea | POST `/tareas` con Bearer token | 201; tarea asignada al usuario autenticado |
| No aceptar propietario enviado | POST `/tareas` incluyendo `usuarioId` | 400 por propiedad no permitida |
| Listado aislado | Dos usuarios crean tareas y listan | Cada usuario ve solo las propias |
| Lectura cruzada | Usuario B solicita ID de tarea de A | 404 |
| Actualización cruzada | Usuario B hace PATCH/PUT de tarea de A | 404; tarea de A no cambia |
| Eliminación cruzada | Usuario B elimina tarea de A | 404; tarea de A permanece |
| Categoría inválida | Crear tarea con `categoriaId` inexistente | 400 |
| Persistencia | Reiniciar API y consultar tareas | Registros permanecen en PostgreSQL |
| Build | `npm run build` con Node 24.11+ | Sin errores de compilación |
| Esquema | `npm run prisma:validate` | Esquema válido |
| Pruebas de hash | `npm run test:security` | Pruebas pasan |
