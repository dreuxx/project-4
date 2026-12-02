# Revisión del proyecto 4
La aplicación está preparada para conectar la cuenta del alumno. Estas pruebas son locales: no acreditan un despliegue remoto.

| Rúbrica | Evidencia |
|---|---|
| REST (25) | Express 5: alta 201, lista y detalle 200, filtro por PDB, edición PATCH y eliminación 200. Después de borrar, GET, PATCH y DELETE por el mismo UUID devolvieron 404. |
| Supabase (20) | El cliente oficial consulta PostgREST. Se aplicó la migración en PostgreSQL local y se probó por HTTP con un rol de servicio local; los roles anon y authenticated no pudieron leer directamente la tabla. Una nota sobrevivió al reinicio de Express y la edición se verificó consultando la fila SQL. Falta repetirlo en tu proyecto alojado. |
| Middleware y validación (15) | Cuerpos inválidos, UUID inválido y ruta mal codificada devuelven errores JSON. El fallo de la base se probó mediante respuesta de error controlada. El logger conserva la ruta completa. |
| TypeScript (10) | Acceso con SupabaseClient<Database> y tipos derivados de observations. Tipos incluidos generados a partir del esquema local; sigue la guía para regenerarlos desde tu cuenta. |
| Vercel (10) | backend/src/app.ts exporta la aplicación; se verificó el arranque local con Node 24 sin cargador TS adicional. Pendiente despliegue y verificación del dominio de producción en incógnito. |
| Documentación y repo (10) | README con las rutas y ejemplos; backend/requests.http para repetir el CRUD. Falta tu historial real de GitHub y reemplazar el marcador de la URL. |
| Explicación (10) | La guía sigue una petición desde React hasta la tabla y describe el flujo de error. La presentación oral la hace el alumno. |

## Prueba de la interfaz
En Chromium a 375 px, usando el build de producción: se guardó una nota, se recargó, se restauró la rotación de 30° con el anticodón resaltado, se editó, se volvió a recargar y se borró. Se interrumpió la lectura inicial: la pantalla mostró el error, sin anunciar que la tabla estaba vacía. Al pulsar Reload notes se recuperó la lista. No hubo errores JavaScript sin capturar ni desbordamiento horizontal en esa prueba.

La prueba de notas usó Express, el cliente de Supabase, PostgREST y PostgreSQL reales en local, con un adaptador local para el prefijo /rest/v1. Para el visor se usaron metadatos de prueba y una respuesta C4′ de 1EHZ descargada de RCSB. No se verificó cada código posible ni se usaron credenciales del alumno.

## Alcance
Es un cuaderno de clase compartido, sin cuentas de usuario: quien conozca la URL de la API puede modificar las notas del demo. CORS no autentica usuarios. Usa datos de ejemplo en un proyecto dedicado. La clave de Supabase queda en el servidor. La entrega a Brightspace necesita tu repo, tu URL de Vercel de producción y una petición completa que funcione.
