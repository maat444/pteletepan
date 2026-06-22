# Guía para Agregar Documentos PDF Descargables

> **Audiencia:** Desarrolladores del proyecto Plan Teleférico Territorio Panche.

## Descripción General

El sitio web está configurado para **ordenar alfabéticamente** y **listar automáticamente** los documentos PDF del proyecto en la sección "Documentación Oficial del Corredor". Los documentos se renderizan dinámicamente desde un array de JavaScript, por lo que no es necesario modificar el HTML.

---

## Pasos para Integrar un Nuevo Documento

### 1. Colocar el archivo PDF en la carpeta `docs/`

Copia el archivo PDF al directorio `docs/` ubicado en la raíz del proyecto:

```
pttp_project/
├── docs/
│   ├── Costos Teleférico Doppelmayr Cundinamarca.pdf   ← existente
│   ├── Informe Teleférico Territorio Panche II.pdf      ← existente
│   └── NuevoDocumento.pdf                               ← tu nuevo archivo
├── js/
│   └── script.js
├── index.html
└── ...
```

### 2. Registrar el documento en `js/script.js`

Abre el archivo `js/script.js` y localiza el array `documentosProyecto` (aprox. línea 360). Añade un nuevo objeto con la siguiente estructura:

```javascript
const documentosProyecto = [
    // ... documentos existentes ...
    {
        title: "Nombre del Documento",
        file: "docs/nombre_archivo.pdf",
        size: "2.4 MB",
        description: "Breve descripción del contenido del documento."
    }
];
```

#### Campos del objeto

| Campo         | Tipo     | Obligatorio | Descripción                                                                 |
|---------------|----------|:-----------:|-----------------------------------------------------------------------------|
| `title`       | `string` | ✅           | Nombre que se mostrará al usuario en la tarjeta de descarga.               |
| `file`        | `string` | ✅           | Ruta relativa al PDF desde la raíz del proyecto (siempre con prefijo `docs/`). |
| `size`        | `string` | ✅           | Tamaño legible del archivo (ej: `"356 KB"`, `"2.4 MB"`).                   |
| `description` | `string` | ✅           | Descripción breve del contenido, visible bajo el título.                   |

### 3. Verificar

- Abre el sitio en un navegador y navega a la sección **"Documentación Oficial del Corredor"** (dentro de Información Técnica).
- Confirma que el nuevo documento aparece en la lista ordenada alfabéticamente.
- Haz clic en el botón de descarga (ícono ⬇) y verifica que el PDF se descargue correctamente.

---

## Comportamiento Automático del Frontend

- **Ordenamiento:** Los documentos se ordenan alfabéticamente por `title` (insensible a mayúsculas/minúsculas) usando `localeCompare` con locale `'es'`.
- **Renderizado:** La función `renderDocuments()` en `script.js` se ejecuta al cargar la página y genera las tarjetas de descarga dinámicamente.
- **No se requiere tocar `index.html`:** El contenedor `#document-list` se llena automáticamente al inicio.

---

## Documentos Actualmente Registrados

| # | Título                                          | Archivo                                                  | Tamaño  |
|---|------------------------------------------------|----------------------------------------------------------|---------|
| 1 | Costos Teleférico Doppelmayr Cundinamarca      | `docs/Costos Teleférico Doppelmayr Cundinamarca.pdf`    | 356 KB  |
| 2 | Informe Teleférico Territorio Panche II        | `docs/Informe Teleférico Territorio Panche II.pdf`      | 225 KB  |

---

## Notas Adicionales

- Los nombres de archivo con **espacios** y **tildes** son válidos, ya que la descarga se maneja con el atributo HTML `download`.
- Si deseas **eliminar** un documento, simplemente remueve su objeto del array `documentosProyecto` y borra el PDF de la carpeta `docs/`.
- La carpeta `docs/` también contiene utilidades de desarrollo (`extract_pdf.py`, `Costos_Teleferico_text.txt`) que **no** se listan en el frontend ya que solo se muestran los archivos registrados en el array.
