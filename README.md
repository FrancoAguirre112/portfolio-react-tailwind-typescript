# Portfolio de Franco Aguirre

Vite, React, TypeScript, Tailwind y GSAP. Online en https://francoaguirre.com.ar.

```sh
npm install
npm run dev
npm run build
```

## Propuestas para clientes

Cada propuesta es una página privada con su propio link: `/propuesta/<nombre>-<código>`. Este repositorio es público, así que los textos y precios viven en `propuestas/`, que git ignora, y online en un almacenamiento privado de Vercel Blob.

1. Creá `propuestas/<nombre>.json` con el formato de [`src/proposal/types.ts`](src/proposal/types.ts). Los dibujos disponibles están en [`src/proposal/drawings.tsx`](src/proposal/drawings.tsx).
2. Mirala con `npm run dev`, en `/propuesta/<nombre del archivo>`.
3. Publicala: `npm run propuesta -- <nombre>`. Revisa el archivo, le agrega el código al nombre, arma un PDF por cada combinación de opcionales y devuelve el link. Para actualizarla, corré lo mismo: el link no cambia.

`--solo-pdf` arma los PDF sin publicar y `--quitar` da de baja el link. Para publicar hace falta `BLOB_READ_WRITE_TOKEN` en `.env.local`.
