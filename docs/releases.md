# Publicacion de releases

Este documento complementa la guia de despliegue. La idea importante es no confundir dos cosas distintas:

- **Deploy**: publicar una version en Render/Railway.
- **Versionado**: identificar formalmente que version fue publicada.

Hoy el proyecto puede desplegar aunque no use tags. Si el equipo decide adoptar versionado formal, los tags deben usarse de manera consistente en backend y frontend.

## Preparacion de una release

1. Desarrollar cambios en ramas `feature/*`.
2. Abrir Pull Requests hacia `develop`.
3. Esperar que GitHub Actions pase en `develop`.
4. Validar manualmente el flujo afectado.
5. Si la politica del equipo usa `main` como rama estable, abrir PR de `develop` hacia `main`.
6. Verificar que Render y Railway hayan desplegado la rama configurada.

## Validacion posterior

Despues del deploy:

1. Verificar backend `/health`.
2. Verificar Swagger en `/api-docs/`.
3. Abrir el frontend productivo en Railway.
4. Probar login con usuarios de demo compartidos por canal privado.
5. Probar al menos el flujo principal afectado.
6. Revisar consola del navegador y logs del backend en Render.
7. Confirmar que los datos se persistan en MongoDB Atlas.

## Versionado

### Opcion A: usar tags SemVer

Si el equipo adopta versionado semantico, usar tags con formato:

```text
vMAJOR.MINOR.PATCH
```

Ejemplos:

- `v1.0.0`: primera version productiva.
- `v1.0.1`: correccion compatible de errores.
- `v1.1.0`: nueva funcionalidad compatible.
- `v2.0.0`: cambio incompatible.

Comandos para registrar una release en el repositorio correspondiente:

```bash
git checkout main
git pull origin main
git tag -a v1.0.0 -m "Primera release productiva"
git push origin v1.0.0
```

Como frontend y backend viven en repositorios separados, si ambos forman parte de la misma release se debe registrar el tag equivalente en ambos repositorios.

### Opcion B: no usar tags

Si el equipo decide no versionar con tags, no conviene prometer SemVer en la documentacion. En ese caso, registrar la release con:

- fecha de publicacion,
- commit SHA del backend,
- commit SHA del frontend,
- deploy ID de Render,
- deploy ID de Railway,
- breve descripcion del cambio publicado.

Esta opcion tiene menos ceremonia, pero el rollback y la auditoria quedan menos claros que con tags.

## Rollback

1. Identificar el ultimo commit, tag o deploy estable.
2. Revertir el cambio problematico o redeployar la version estable desde Render/Railway.
3. Ejecutar nuevamente las validaciones acordadas para la release.
4. Publicar el hotfix por el mismo circuito de PR y CI.
5. Si se usan tags SemVer, registrar una version correctiva, por ejemplo `v1.0.1`.
