# Configurar y entregar el proyecto 4

## 1. Usar los ZIP
Cada ZIP contiene el código completo hasta esa etapa. La etapa 05 revisada es la versión final y contiene todo el código. Si ya aplicaste la 04, continúa con la 05. Si trabajas por PR empieza por 01, copia el contenido a la raíz de tu repo actual, revisa y prueba el cambio, abre tu PR y después sigue con 02, 03 y 04. Conserva tu carpeta .git. No subas los ZIP, node_modules, dist ni .env. Para entender qué cambió mira el archivo ETAPA.txt en cada ZIP.

## 2. Preparar Supabase
Crea un proyecto de prueba en Supabase y abre su SQL Editor. Ejecuta una vez backend/supabase/migrations/001_observations.sql sobre una base nueva. La tabla observations debe aparecer en public. Deja habilitada la Data API para el esquema public. La migración habilita RLS, quita permisos directos a clientes públicos y concede CRUD al rol del servidor.
En backend copia .env.example a .env. Define SUPABASE_URL con la URL de proyecto y SUPABASE_SERVICE_ROLE_KEY con la clave secreta del servidor (secret key o service_role). No uses una clave publishable/anon ni pongas la clave secreta en una variable VITE_. Deja CLIENT_ORIGIN=http://localhost:5173 para la prueba local.

Los tipos incluidos se generaron con el generador oficial de Supabase postgres-meta contra PostgreSQL local (PGlite) con esta migración. Para generar la versión de TU esquema, desde backend, con la CLI de Supabase instalada:
```bash
supabase login
supabase gen types typescript --project-id TU_PROJECT_REF --schema public > src/database.tmp.ts && mv src/database.tmp.ts src/database.types.ts
npm ci
npm run typecheck
npm test
npm run dev
```
TU_PROJECT_REF es el identificador del proyecto, no una clave. Repite la generación después de modificar la tabla y revisa el diff. Si modificas el puerto local del backend, actualiza el proxy de vite.config.js.

## 3. Verificar en tu computadora
En otra terminal, desde la raíz: npm ci y npm run dev. Abre la dirección local que muestra Vite. Con la API en el puerto 3001, guarda una nota de 1EHZ, recarga, edítala, restaura el ángulo y elimínala. Verifica también que la fila aparezca, cambie y desaparezca en Supabase. En backend/requests.http hay solicitudes para repetir el ciclo sin React. Copia el ID real que devuelve POST. Una lista vacía con estado 200 indica conexión válida y tabla vacía; un 500 indica que debes revisar variables, tabla y permisos.

## 4. Vercel para la API
Importa el repo existente como proyecto nuevo y configura Root Directory = backend. Selecciona Express si se pide framework. Usa Node 24; deja los valores automáticos del framework para el build y la salida. src/app.ts exporta app por defecto; src/local.ts solo arranca el servidor de desarrollo. En Production configura SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY y CLIENT_ORIGIN (el origen exacto del frontend, sin barra final, por ejemplo https://apirea.netlify.app). Publica o redeploy después de cambiar variables.
Abre el dominio estable de producción en incógnito: / devuelve información; /api/observations?pdb=1EHZ consulta realmente la base. Si pide iniciar sesión, revisa la protección de la URL de producción antes de entregar.

## 5. Conectar tu sitio en Netlify
Para el frontend selecciona la raíz del repositorio, comando npm run build y carpeta dist. Configura solo VITE_API_BASE_URL con el origen público de Vercel (sin /api/observations). Recompila el frontend; una carpeta dist generada antes de definir esa variable no apunta a tu nuevo backend. Si cambias de dominio en Netlify, actualiza CLIENT_ORIGIN en Vercel y redeploy. Prueba guardar y recargar en la web publicada.

## 6. Brightspace y tutoría
Sustituye el enlace pendiente del README. Entrega la URL pública del repo, el dominio de producción de la API y una petición completa, por ejemplo GET https://TU-DOMINIO-DE-PRODUCCION/api/observations?pdb=1EHZ (reemplaza el dominio). Comprueba ambos enlaces en incógnito. No hemos publicado el repo ni desplegado la API por ti.

Para explicar el código: sigue una nota desde ObservationForm hasta useObservations, después a POST en backend/src/observations.ts. Explica por qué se valida el texto antes de insertarlo, cómo el tipo Insert refleja el esquema y por qué la respuesta es 201. Después sigue GET por id: si la fila no existe se produce un 404; si falla Supabase se produce un 500. El middleware final convierte ambos en JSON. La clave secreta nunca viaja a React. Las observaciones sobreviven a una recarga porque la siguiente petición lee la tabla.
