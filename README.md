# FEN al Rescate – Piura

Dashboard de monitoreo del abastecimiento familiar ante El Niño costero. Usa Next.js 15 con App Router, TypeScript, Tailwind CSS y Recharts.

## Datos y métricas

- 800 entrevistas simuladas y reproducibles del 01 al 05 de diciembre de 2026. Cada entrevista representa una familia y registra la disponibilidad de los 40 productos consultados. Los identificadores tienen el prefijo `SIM-`.
- El catálogo cubre los 65 distritos de las ocho provincias de Piura. El CSV usa la capital provincial como ciudad de referencia. [Información territorial de la PCM](https://www.gob.pe/institucion/pcm/campa%C3%B1as/4346-piura-informacion-territorial) · [Relación de distritos en el D. S. N.º 149-2026-PCM](https://mef.gob.pe/contenidos/inv_publica/images/Fen2026_2027/DS_N_149-2026-PCM.pdf#page=24).
- Una familia está en estado crítico con menos de 10 productos. Un distrito es crítico cuando al menos el 50 % de sus familias encuestadas está en esa situación. El top 10 incluye distritos que alcanzan el umbral crítico y se ordena por porcentaje, cantidad de casos y nombre.
- El promedio diario divide las entrevistas filtradas entre las fechas de la campaña y de los registros guardados que entran en el rango. Incluye fechas que quedaron con cero resultados al filtrar. El déficit de un producto cuenta cuántas familias de la selección carecen de él. Las barras apiladas calculan los porcentajes sobre los registros filtrados de cada territorio.
- El CSV exporta únicamente la selección actual. Incluye la fecha, la ubicación, el identificador simulado, la cantidad disponible, el cumplimiento del mínimo y una columna por producto.

## Evaluar el abastecimiento de una familia

Desde el dashboard, abre **Evaluar abastecimiento**. Ingresa cualquier DNI de ocho dígitos con la contraseña de demostración `111111`. En el formulario, escribe el DNI de ocho dígitos del encuestado, selecciona la provincia y el distrito, marca los productos disponibles y pulsa **Registrar encuesta**. La aplicación abre **Mis encuestas** con el total del encuestador, el desglose por provincia y el resultado del último registro.

Los encuestadores simulados `00000001` a `00000008` tienen 100 encuestas cada uno. El CSV histórico incluye su identificador. Los registros nuevos se guardan por DNI en el navegador y se suman al historial de ese encuestador. Para las pruebas, usa DNI ficticios.

El dashboard suma a la simulación las encuestas guardadas por formulario y los Excel importados en el mismo navegador. Los filtros se amplían a las fechas ingresadas y el CSV de la selección identifica la fuente de cada fila. El formulario se registra con la fecha de Lima y Excel conserva el día indicado en cada fila. Al volver a importar el mismo DNI del entrevistado y día, se actualiza su registro existente.

En **Evaluar un lote de Excel**, descarga la plantilla y carga un archivo `.xlsx`. Completa una familia por fila en la primera hoja, debajo de las cabeceras. Ingresa la fecha en `dia entrevista` (DD/MM/AAAA), el DNI de ocho dígitos del entrevistado en `dni entrevista`, la provincia, el distrito y Sí o No para cada producto. La columna de DNI usa formato de texto para conservar los ceros iniciales. Antes de generar el informe, la aplicación muestra las cabeceras que deben corregirse y la fila y letra de cada celda inválida. El informe muestra el período de entrevistas, los casos por distrito y los cinco productos más ausentes entre las familias críticas. El archivo se procesa en el navegador.

## Ejecutar y verificar

Con Node.js 22 o superior:

```bash
npm ci
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). El proyecto funciona sin variables de entorno y los datos se generan localmente.

```bash
npm test
npm run lint
npm run build
npm start
```

`npm start` sirve la compilación de producción en la misma URL. Detén el servidor de desarrollo antes de iniciarlo.

## Capturas sugeridas

- Vista general de escritorio con los cinco indicadores, la evolución diaria y el ranking de productos.
- Comparativo distrital y tabla prioritaria con una provincia seleccionada.
- Vista móvil con filtros apilados y una selección sin resultados.

## Subir a GitHub

Crea un repositorio vacío llamado `fen-al-rescate-piura`. En la carpeta del proyecto, reemplaza `TU_USUARIO` y ejecuta:

```bash
git remote add origin https://github.com/TU_USUARIO/fen-al-rescate-piura.git
git push -u origin main
```

## Publicar en Vercel

### Importación web

1. Abre [Vercel New Project](https://vercel.com/new), conecta GitHub e importa el repositorio.
2. Selecciona el preset **Next.js** y conserva la raíz del repositorio como directorio del proyecto.
3. Pulsa **Deploy**. [Guía de despliegue desde un repositorio Git](https://vercel.com/docs/git).

### CLI

Desde la raíz del proyecto:

```bash
npm i -g vercel
vercel
vercel --prod
```

El primer comando de Vercel vincula el proyecto y publica una vista previa. El segundo despliegue devuelve la URL de producción. [Guía de despliegue con Vercel CLI](https://vercel.com/docs/cli/deploying-from-cli).
