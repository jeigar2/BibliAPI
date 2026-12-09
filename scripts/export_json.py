import json
import os
import re
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))
from biblia_info import BibliaInfo


def exportar_libros(biblia_info: BibliaInfo, salida_dir: str) -> None:
    """Exporta la lista de libros y sus metadatos a libros.json."""
    libros = biblia_info.obtener_todos_libros()
    ruta = os.path.join(salida_dir, "libros.json")
    with open(ruta, "w", encoding="utf-8") as f:
        json.dump(libros, f, ensure_ascii=False, indent=2)
    print(f"Exportados {len(libros)} libros en {ruta}")


def exportar_capitulos(crudo_dir: str, capitulos_dir: str) -> None:
    """Convierte cada archivo .txt de Biblia_crudo en un JSON de párrafos limpios."""
    os.makedirs(capitulos_dir, exist_ok=True)
    archivos = sorted(f for f in os.listdir(crudo_dir) if f.endswith(".txt"))
    total = 0

    for nombre in archivos:
        ruta_entrada = os.path.join(crudo_dir, nombre)
        with open(ruta_entrada, "r", encoding="utf-8") as f:
            lineas = f.readlines()

        if len(lineas) > 25:
            lineas = lineas[19:-6]
        contenido = "".join(lineas)
        parrafos = [p.strip() for p in contenido.split("\n\n") if p.strip()]

        es_salmo = nombre.startswith("Sal_")
        if not es_salmo:
            parrafos = [" ".join(p.split()) for p in parrafos]

        versiculos = []
        for parrafo in parrafos:
            match = re.match(r"^\s*(\d+)", parrafo)
            num = int(match.group(1)) if match else None
            versiculos.append({"numero": num, "texto": parrafo})

        nombre_json = nombre[:-4] + ".json"
        ruta_salida = os.path.join(capitulos_dir, nombre_json)
        with open(ruta_salida, "w", encoding="utf-8") as f:
            json.dump(versiculos, f, ensure_ascii=False)
        total += 1

    print(f"Exportados {total} capítulos en {capitulos_dir}")


def main() -> None:
    raiz = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    os.chdir(raiz)

    salida_dir = os.path.join(raiz, "frontend", "public", "data")
    capitulos_dir = os.path.join(salida_dir, "capitulos")
    os.makedirs(salida_dir, exist_ok=True)

    biblia_info = BibliaInfo()
    exportar_libros(biblia_info, salida_dir)
    exportar_capitulos(os.path.join(raiz, "Biblia_crudo"), capitulos_dir)


if __name__ == "__main__":
    main()
