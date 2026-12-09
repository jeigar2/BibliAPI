export interface LibroRegistro {
  Libro: string;
  Abrev: string;
  Total: number;
  Testamento: 'AT' | 'NT' | 'Desconocido';
}

export interface LibroInfo {
  abreviatura: string;
  nombre: string;
  testamento: string;
  totalCapitulos: number;
}

export class BibliaInfoClient {
  private libros: LibroRegistro[] = [];
  private abrevMap = new Map<string, LibroInfo>();
  private nombreMap = new Map<string, LibroInfo>();

  async cargar(): Promise<void> {
    if (this.libros.length > 0) return;
    const res = await fetch('/data/libros.json');
    if (!res.ok) {
      throw new Error(`No se pudo cargar libros.json (${res.status})`);
    }
    this.libros = (await res.json()) as LibroRegistro[];

    for (const item of this.libros) {
      const nombreLimpio = item.Libro.replace(/_/g, ' ');
      const info: LibroInfo = {
        abreviatura: item.Abrev,
        nombre: nombreLimpio,
        testamento: item.Testamento,
        totalCapitulos: item.Total,
      };
      this.abrevMap.set(item.Abrev.toLowerCase(), info);
      this.nombreMap.set(nombreLimpio.toLowerCase(), info);
    }
  }

  obtenerTodosLibros(): LibroInfo[] {
    return this.libros.map((item) => ({
      abreviatura: item.Abrev,
      nombre: item.Libro.replace(/_/g, ' '),
      testamento: item.Testamento,
      totalCapitulos: item.Total,
    }));
  }

  obtenerInfoLibro(referencia: string): LibroInfo | null {
    const key = referencia.trim().toLowerCase();
    return this.abrevMap.get(key) ?? this.nombreMap.get(key) ?? null;
  }

  validarCapitulo(info: LibroInfo, capitulo: number): boolean {
    return capitulo >= 1 && capitulo <= info.totalCapitulos;
  }
}
