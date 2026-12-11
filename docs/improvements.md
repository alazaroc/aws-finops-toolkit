# Mejoras detectadas

Fruto de la revisión del código y de la documentación. Solo lo pendiente: cuando una mejora se aplica, se borra de la lista.
Última revisión: 2026-12-11 (commit `556de25`)

## Prioridad alta

## Prioridad media

- **El lint no cubre `domain/` ni `lambdas/`.** El script `eslint src/**/*.ts` sin comillas lo expande `sh` sin globstar como `src/*/*.ts`, así que solo se revisan `core`, `infrastructure` y `types`; los servicios de dominio y los 5 handlers (la mayor parte del código) quedan fuera de `npm run lint`, de `validate` y de CI. Evidencia: `package.json:17`, `package.json:18`, `.github/workflows/ci.yml:27`.
- **CI no ejecuta la comprobación de formato.** El pipeline lanza `npm run lint`, pero no `format:check` (incluido en `quality:check`), de modo que el formato solo se vigila en el pre-commit local. Evidencia: `.github/workflows/ci.yml:27-34`, `package.json:20`.
- **Tests superficiales en las piezas más grandes.** `historical-cost-service.ts` (531 líneas) y `html-builder.ts` (901 líneas) no tienen test propio o solo uno mínimo: `html-builder.test.ts` comprueba dos cadenas y `cost-explorer-client.test.ts` una función auxiliar. Los tests de los handlers mockean el servicio entero, por lo que la lógica de informes y anomalías apenas se ejercita. Evidencia: `tests/unit/infrastructure/html-builder.test.ts:1-15`, `tests/unit/domain/costs/cost-explorer-client.test.ts:1-9`, `tests/unit/lambdas/cost-analyzer/index.test.ts:19-50`.
- **Las 5 Lambdas no están en la monitorización central.** Se llaman `finops-*` y la pila de la cuenta `webs` en `platform/aws-observability` solo vigila funciones que contienen `-prod`, así que sus errores no llegan al router de alertas ni a Telegram. Habría que añadir el prefijo `finops-` a su lista. Evidencia: `template.yaml:210`, `template.yaml:293`, `platform/aws-observability/infra/cdk/bin/app.ts:15`.
- **Grupos de logs sin retención.** Los 5 `AWS::Logs::LogGroup` no definen `RetentionInDays`, por lo que los logs se acumulan indefinidamente. Evidencia: `template.yaml:417-450`.

## Prioridad baja

- **Lambda histórica sin disparador.** `HistoricalCostFunction` se despliega sin evento ni API (el bloque `Events` y `ApiGateway` están comentados con un TODO de seguridad) y solo se invoca a mano con `aws lambda invoke`; el comentario del recurso sigue diciendo «API Gateway triggered». Retirar los comentarios muertos o decidir la API. Evidencia: `template.yaml:287`, `template.yaml:313-320`, `template.yaml:451-460`, `docs/usage.md:29`.
- **`ses:SendEmail` con `Resource: "*"`.** Las 4 Lambdas que envían correo pueden usar cualquier identidad SES de la cuenta; bastaría limitar a la identidad de `FromEmail`. Evidencia: `template.yaml:243-245`, `template.yaml:283-285`, `template.yaml:365-367`, `template.yaml:412-414`.
