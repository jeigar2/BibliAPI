import { BibliaInfoClient, LibroInfo } from './bibliaInfo';

export interface VersiculoItem {
  numero: number | null;
  texto: string;
}

export interface ResultadoBusqueda {
  libro: LibroInfo;
  capitulo: number;
  versiculos: VersiculoItem[];
  error?: string;
}

const REF_REGEX = /^(\d*)\s*([A-Za-zÁÉÍÓÚáéíóúÑñ]+)\s*(\d+)(?:,\s*(-?\d+)?(?:-(-?\d+)?)?)?$/;

export async function buscarVersiculos(
  referencia: string,
  bibliaInfo: BibliaInfoClient
): Promise<ResultadoBusqueda | { error: string }> {
  await bibliaInfo.cargar();

  const match = referencia.trim().match(REF_REGEX);
  if (!match) {
    return { error: 'Formato de referencia inválido. Ejemplos: "Gn 1, 1", "1 Co 1, 3-6", "Sal 23"' };
  }

  const [, numPrefijo, libroRef, capituloStr, vInicioStr, vFinStr] = match;
  const libroLookup = numPrefijo ? `${numPrefijo} ${libroRef}` : libroRef;
  const info =
    bibliaInfo.obtenerInfoLibro(libroLookup) ?? bibliaInfo.obtenerInfoLibro(libroRef);

  if (!info) {
    return { error: `Libro no encontrado: ${libroLookup}` };
  }

  const capitulo = parseInt(capituloStr, 10);
  if (!bibliaInfo.validarCapitulo(info, capitulo)) {
    return {
      error: `Capítulo ${capitulo} fuera de rango para ${info.nombre} (1-${info.totalCapitulos})`,
    };
  }

  const nombreArchivo = numPrefijo
    ? `${numPrefijo}_${info.abreviatura}_${capitulo}`
    : `${info.abreviatura}_${capitulo}`;

  const res = await fetch(`/data/capitulos/${encodeURIComponent(nombreArchivo)}.json`);
  if (!res.ok) {
    return { error: `No se encontró el capítulo ${nombreArchivo}` };
  }

  const todosVersiculos = (await res.json()) as VersiculoItem[];

  if (vInicioStr === undefined && vFinStr === undefined) {
    return { libro: info, capitulo, versiculos: todosVersiculos };
  }

  const inicio = vInicioStr ? parseInt(vInicioStr, 10) : 1;
  const fin = vFinStr ? parseInt(vFinStr, 10) : Number.POSITIVE_INFINITY;

  const filtrados = todosVersiculos.filter(
    (v) => v.numero !== null && v.numero >= inicio && v.numero <= fin
  );

  if (filtrados.length === 0) {
    return { error: 'No se encontraron versículos para ese rango' };
  }

  return { libro: info, capitulo, versiculos: filtrados };
}
