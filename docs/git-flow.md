# Git flow

## Branches principales
- `main`: refleja producción o la entrega aprobada más estable.
- `develop`: integra el trabajo validado para la próxima entrega.

## Ramas de trabajo
- `feature/<tema>`: nuevas funcionalidades del producto, por ejemplo `feature/scheduling-appointments`.
- `release/<version>`: preparación de una entrega, documentación final y fixes menores sin agregar alcance nuevo.
- `hotfix/<tema>`: correcciones urgentes que salen desde `main`.

## Flujo recomendado
1. Actualizar `develop` antes de arrancar trabajo nuevo.
2. Crear una rama `feature/*` desde `develop`.
3. Hacer commits pequeños usando conventional commits, por ejemplo `feat: add appointment cancellation rule`.
4. Abrir PR hacia `develop` para features.
5. Cuando una entrega esté lista, crear `release/*` desde `develop`, cerrar detalles y mergear a `main` y `develop`.
6. Si aparece un problema crítico en una entrega, crear `hotfix/*` desde `main` y mergear luego tanto a `main` como a `develop`.

## Convenciones
- Mantener una rama por objetivo de negocio.
- Evitar commits mezclando refactor grande con funcionalidad nueva.
- No desarrollar directo sobre `main` ni `develop`.
- Nombrar ramas en minúscula y con guiones medios.
