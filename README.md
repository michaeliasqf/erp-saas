# ERP SaaS

Sistema ERP modular y multiempresa (multi-tenant), ejecutable localmente con Docker.

## Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | Next.js 16, React 19, TypeScript, TailwindCSS, shadcn/ui |
| Estado | Zustand, TanStack Query |
| Backend | Node.js, Fastify, TypeScript, Prisma ORM |
| Microservicios | Python FastAPI (reportes, PDFs, IA) |
| Base de datos | PostgreSQL 16 |
| Cache | Redis 7 |
| Autenticación | JWT + Refresh Token + RBAC |
| Infraestructura | Docker y Docker Compose |

## Estructura del proyecto

```
erp-saas/
├── packages/
│   ├── shared/           # Tipos compartidos, utilidades
│   ├── backend/          # API REST Fastify
│   │   ├── prisma/       # Schema + migraciones + seed
│   │   └── src/
│   │       ├── common/   # Middleware, utils, errores, tipos
│   │       └── modules/  # Módulos por dominio
│   │           ├── auth/
│   │           ├── users/
│   │           ├── companies/
│   │           ├── inventory/
│   │           ├── sales/
│   │           ├── purchases/
│   │           └── dashboard/
│   └── frontend/         # Next.js 15 App Router
│       └── src/
│           ├── app/      # Páginas y layouts
│           ├── components/ # UI, forms, tables, layout
│           ├── services/  # API calls
│           ├── stores/    # Zustand stores
│           ├── hooks/     # Custom hooks
│           └── types/     # TypeScript interfaces
├── services/
│   └── python-reports/   # FastAPI microservicio
├── docker/                # Dockerfiles + docker-compose
└── .github/workflows/     # CI/CD
```

## Arquitectura modular

Cada módulo backend sigue la misma estructura:

```
/modules/<modulo>/
├── controllers/   # Manejo de request/response
├── services/      # Lógica de negocio
├── repositories/  # Acceso a datos (Prisma)
├── schemas/       # Validación Zod
├── routes/        # Definición de endpoints
├── dtos/          # Interfaces de entrada/salida
└── __tests__/     # Tests unitarios
```

## Multi-tenant

El aislamiento entre empresas es **lógico** (por fila):
- Cada tabla incluye `tenant_id` y `company_id`
- El middleware de autenticación extrae el tenant del JWT
- Todos los queries filtran automáticamente por `tenant_id`
- Las relaciones únicas incluyen `[tenantId, companyId, campo]`

## Modelo de datos (Prisma)

- **Tenant** → Empresa raíz (cliente SaaS)
- **Company** → Sucursal/entidad dentro del tenant
- **User** → Usuario con rol (SUPER_ADMIN, ADMIN, MANAGER, USER)
- **Product** → Producto con SKU único por compañía
- **Category** → Categoría jerárquica (auto-referencia)
- **StockMovement** → Trazabilidad de inventario (IN/OUT/ADJUSTMENT)
- **Customer/Supplier** → Clientes y proveedores
- **Invoice/Purchase** → Facturas y órdenes de compra con items

## API Endpoints

### Auth
- `POST /api/v1/auth/login` - Inicio de sesión
- `POST /api/v1/auth/register` - Registro (SUPER_ADMIN)
- `POST /api/v1/auth/refresh` - Refrescar token
- `POST /api/v1/auth/forgot-password` - Olvidé contraseña
- `POST /api/v1/auth/reset-password` - Resetear contraseña
- `POST /api/v1/auth/logout` - Cerrar sesión
- `GET /api/v1/auth/me` - Perfil del usuario

### Users
- `GET /api/v1/users` - Listar usuarios (paginado)
- `GET /api/v1/users/:id` - Obtener usuario
- `POST /api/v1/users` - Crear usuario
- `PUT /api/v1/users/:id` - Actualizar usuario
- `DELETE /api/v1/users/:id` - Eliminar (soft delete)

### Companies
- `GET /api/v1/companies` - Listar empresas
- `GET /api/v1/companies/:id` - Obtener empresa
- `POST /api/v1/companies` - Crear empresa
- `PUT /api/v1/companies/:id` - Actualizar empresa
- `DELETE /api/v1/companies/:id` - Eliminar

### Inventory
- `GET /api/v1/products` - Listar productos
- `GET /api/v1/products/:id` - Obtener producto
- `POST /api/v1/products` - Crear producto
- `PUT /api/v1/products/:id` - Actualizar producto
- `DELETE /api/v1/products/:id` - Eliminar producto
- `GET /api/v1/categories` - Listar categorías
- `POST /api/v1/categories` - Crear categoría
- `PUT /api/v1/categories/:id` - Actualizar categoría
- `DELETE /api/v1/categories/:id` - Eliminar categoría
- `GET /api/v1/stock-movements` - Movimientos de stock
- `POST /api/v1/stock-movements` - Registrar movimiento

### Sales
- `GET /api/v1/customers` - Listar clientes
- `POST /api/v1/customers` - Crear cliente
- `PUT /api/v1/customers/:id` - Actualizar cliente
- `DELETE /api/v1/customers/:id` - Eliminar cliente
- `GET /api/v1/invoices` - Listar facturas
- `GET /api/v1/invoices/:id` - Obtener factura
- `POST /api/v1/invoices` - Crear factura
- `PUT /api/v1/invoices/:id` - Actualizar factura
- `PATCH /api/v1/invoices/:id/status` - Cambiar estado

### Purchases
- `GET /api/v1/suppliers` - Listar proveedores
- `POST /api/v1/suppliers` - Crear proveedor
- `PUT /api/v1/suppliers/:id` - Actualizar proveedor
- `DELETE /api/v1/suppliers/:id` - Eliminar proveedor
- `GET /api/v1/purchases` - Listar órdenes de compra
- `GET /api/v1/purchases/:id` - Obtener orden
- `POST /api/v1/purchases` - Crear orden
- `PUT /api/v1/purchases/:id` - Actualizar orden
- `PATCH /api/v1/purchases/:id/status` - Cambiar estado

### Dashboard
- `GET /api/v1/dashboard/summary` - Métricas generales

## Seguridad

- JWT con access/refresh token
- RBAC con 4 roles
- Rate limiting (100 req/min por IP)
- Helmet (headers de seguridad)
- CORS configurado
- Validación estricta con Zod
- Bcrypt (12 rondas) para contraseñas
- SQL injection prevenido por Prisma
- Soft delete en todas las entidades
- Aislamiento multi-tenant por middleware

## Respuesta API estándar

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "tokens": { ... }
  }
}
```

```json
{
  "success": false,
  "message": "Invalid email or password",
  "error": "UnauthorizedError"
}
```

## Inicio rápido

```bash
# 1. Clonar
git clone https://github.com/michaeliasqf/erp-saas.git
cd erp-saas

# 2. Variables de entorno
cp .env.example .env

# 3. Iniciar todo el ERP (requiere Docker Desktop)
docker compose -f docker/docker-compose.yml up --build -d
```

Al iniciar, el backend aplica las migraciones y carga el usuario de demostración
automáticamente. Después abre:

- Aplicación: http://localhost:3000
- API/Swagger: http://localhost:4000/docs
- Servicio de reportes: http://localhost:8000/docs

Para detener los servicios sin borrar los datos:

```bash
docker compose -f docker/docker-compose.yml down
```

## Desarrollo y verificación

Requiere Node.js 22 o superior y PostgreSQL/Redis (pueden ejecutarse con Docker).

```bash
npm ci
npm run db:migrate
npm run db:seed
npm run check
```

Con el backend ejecutándose en el puerto 4000, la prueba funcional completa se
ejecuta así:

```bash
npm run test:smoke
```

Esta prueba recorre login, creación de producto/cliente/proveedor, emisión y
cancelación de factura, recepción de compra, actualización transaccional de stock
y dashboard.

## Seed por defecto

- Admin: `admin@erp.com` / `Admin123!`

Estas credenciales son únicamente para desarrollo. Antes de publicar el sistema,
cambia las claves JWT y la contraseña inicial en tu archivo `.env`.

## Decisiones arquitectónicas

1. **Módulos vs capas**: Cada dominio tiene su propia estructura (controlador, servicio, repositorio) en lugar de capas globales. Esto facilita la extensión y el mantenimiento.

2. **Multi-tenant lógico**: Se eligió aislamiento por fila (no bases de datos separadas) por simplicidad y costo. El middleware garantiza que ningún query cruce tenantes.

3. **Python para tareas pesadas**: Los reportes PDF, Excel, y futura IA van en un microservicio Python separado para no bloquear el event loop de Node.js.

4. **Fastify sobre Express**: Fastify es más rápido, tiene mejor manejo de TypeScript, validación integrada, y mejor ecosistema de plugins.

5. **Prisma sobre raw SQL**: Prisma proporciona type safety, migraciones, y prevención de SQL injection de forma nativa.

6. **Sin GraphQL**: REST es más simple, más fácil de cachear, y suficiente para un ERP. GraphQL añadiría complejidad innecesaria.

7. **Zustand sobre Redux**: Zustand es más simple, con menos boilerplate, y suficiente para el estado global del frontend.
