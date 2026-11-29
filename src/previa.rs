//! Vista previa integrada: imágenes, hojas de cálculo, texto de documentos
//! (Word/PowerPoint/OpenDocument), texto de PDF y texto plano.
//!
//! Solo decodifica — nunca ejecuta — y todo va acotado (tamaño de archivo,
//! dimensiones, filas): los archivos vienen de fuentes no fiables.

use crate::idioma::{tfmt, tr};
use std::io::{Cursor, Read};
use std::path::Path;

pub enum Previa {
    /// RGBA de 8 bits, ya reducida si era enorme. `info`: "PNG · 1920×1080".
    Imagen { ancho: usize, alto: usize, rgba: Vec<u8>, info: String },
    Texto(Vec<String>),
    /// No hay vista previa integrada para este formato.
    Nada,
}

// shortcut: la vista previa se genera en el hilo de la interfaz, así que el tope es bajo;
// subirlo cuando se genere en un hilo aparte.
const MAX_ARCHIVO: u64 = 64 << 20;
const MAX_LADO: u32 = 4096; // por encima se reduce: límite habitual de textura
const MAX_FILAS: usize = 2000;
const MAX_COLS: usize = 40;
const MAX_CELDA: usize = 28;

pub fn generar(ruta: &Path) -> Previa {
    match std::fs::metadata(ruta) {
        Ok(md) if md.len() > MAX_ARCHIVO => return Previa::Texto(vec![tr("File too large for the built-in preview (over 64 MiB). Use “Open externally”.", "Archivo demasiado grande para la vista previa integrada (más de 64 MiB). Usa «Abrir fuera».").into()]),
        Err(e) => return Previa::Texto(vec![tfmt(tr("could not read: {}", "no se pudo leer: {}"), &[e.to_string()])]),
        _ => {}
    }
    match std::fs::read(ruta) {
        Ok(d) => de_bytes(&d),
        Err(e) => Previa::Texto(vec![tfmt(tr("could not read: {}", "no se pudo leer: {}"), &[e.to_string()])]),
    }
}

pub fn de_bytes(d: &[u8]) -> Previa {
    // Un decodificador que entre en pánico con un archivo corrupto no debe tumbar la app.
    std::panic::catch_unwind(|| interno(d)).unwrap_or_else(|_| Previa::Texto(vec![tr("The file is damaged or unusual: preview failed.", "El archivo está dañado o es inusual: la vista previa ha fallado.").into()]))
}

fn interno(d: &[u8]) -> Previa {
    if image::guess_format(d).is_ok() {
        return imagen(d).unwrap_or(Previa::Nada);
    }
    if d.starts_with(b"%PDF-") {
        return match pdf_extract::extract_text_from_mem(d) {
            Ok(t) if !t.trim().is_empty() => Previa::Texto(lineas(&t)),
            Ok(_) => Previa::Texto(vec![tr("This PDF has no extractable text (scanned pages or images only). Use “Open externally”.", "Este PDF no tiene texto extraíble (páginas escaneadas o solo imágenes). Usa «Abrir fuera».").into()]),
            Err(e) => Previa::Texto(vec![tfmt(tr("could not read the PDF text: {}", "no se pudo leer el texto del PDF: {}"), &[e.to_string()])]),
        };
    }
    if d.starts_with(b"PK\x03\x04") {
        return documento_zip(d);
    }
    if d.starts_with(&[0xD0, 0xCF, 0x11, 0xE0]) {
        return hojas(d).unwrap_or(Previa::Nada); // .xls antiguo
    }
    let cab = &d[..d.len().min(4096)];
    if !d.is_empty() && !cab.contains(&0) && (std::str::from_utf8(&d[..d.len().min(4 << 20)]).is_ok() || es_utf8_cortado(d)) {
        return Previa::Texto(lineas(&String::from_utf8_lossy(&d[..d.len().min(4 << 20)])));
    }
    Previa::Nada
}

/// Texto UTF-8 válido salvo por el corte a 4 MiB en mitad de un carácter.
fn es_utf8_cortado(d: &[u8]) -> bool {
    let c = &d[..d.len().min(4 << 20)];
    !c.is_empty() && !c[..c.len().min(4096)].contains(&0) && matches!(std::str::from_utf8(c), Err(e) if e.error_len().is_none())
}

fn lineas(t: &str) -> Vec<String> {
    t.lines().take(200_000).map(|l| l.replace('\t', "    ")).collect()
}

fn imagen(d: &[u8]) -> Option<Previa> {
    let mut r = image::ImageReader::new(Cursor::new(d)).with_guessed_format().ok()?;
    let mut lim = image::Limits::default();
    lim.max_image_width = Some(20_000);
    lim.max_image_height = Some(20_000);
    lim.max_alloc = Some(768 << 20);
    r.limits(lim);
    let formato = r.format().map(|f| format!("{f:?}").to_uppercase()).unwrap_or_default();
    let img = match r.decode() {
        Ok(i) => i,
        Err(e) => return Some(Previa::Texto(vec![tfmt(tr("could not decode the image: {}", "no se pudo decodificar la imagen: {}"), &[e.to_string()])])),
    };
    let (w, h) = (img.width(), img.height());
    let img = if w > MAX_LADO || h > MAX_LADO { img.thumbnail(MAX_LADO, MAX_LADO) } else { img };
    let rgba = img.to_rgba8();
    Some(Previa::Imagen { ancho: rgba.width() as usize, alto: rgba.height() as usize, rgba: rgba.into_raw(), info: format!("{formato} · {w}×{h}") })
}

/// Hojas de cálculo (xlsx, xls, ods) como tabla de texto alineada.
fn hojas(d: &[u8]) -> Option<Previa> {
    use calamine::Reader;
    // Se elige el lector por el contenido (la autodetección de calamine va por extensión).
    let c = Cursor::new(d);
    let mut libro = if d.starts_with(&[0xD0, 0xCF]) {
        calamine::Sheets::Xls(calamine::Xls::new(c).ok()?)
    } else if buscar_nombre(d, b"xl/workbook.xml") {
        calamine::Sheets::Xlsx(calamine::Xlsx::new(c).ok()?)
    } else if buscar_nombre(d, b"xl/workbook.bin") {
        calamine::Sheets::Xlsb(calamine::Xlsb::new(c).ok()?)
    } else {
        calamine::Sheets::Ods(calamine::Ods::new(c).ok()?)
    };
    let mut out = Vec::new();
    for nombre in libro.sheet_names().into_iter().take(20) {
        let Ok(rango) = libro.worksheet_range(&nombre) else { continue };
        let (filas, cols) = rango.get_size();
        out.push(format!("══ {nombre} · {filas} × {cols} ══"));
        let tabla: Vec<Vec<String>> = rango
            .rows()
            .take(MAX_FILAS)
            .map(|f| f.iter().take(MAX_COLS).map(|c| c.to_string().replace(['\n', '\r', '\t'], " ").chars().take(MAX_CELDA).collect()).collect())
            .collect();
        let mut anchos = vec![0usize; cols.min(MAX_COLS)];
        for f in &tabla {
            for (i, c) in f.iter().enumerate() {
                anchos[i] = anchos[i].max(c.chars().count());
            }
        }
        for f in &tabla {
            let l: Vec<String> = f.iter().enumerate().map(|(i, c)| format!("{c:<w$}", w = anchos[i])).collect();
            out.push(l.join(" │ ").trim_end().to_string());
        }
        if filas > MAX_FILAS || cols > MAX_COLS {
            out.push(tfmt(tr("… showing the first {} rows and {} columns", "… se muestran las primeras {} filas y {} columnas"), &[MAX_FILAS.to_string(), MAX_COLS.to_string()]));
        }
        out.push(String::new());
    }
    (!out.is_empty()).then_some(Previa::Texto(out))
}

fn buscar_nombre(d: &[u8], nombre: &[u8]) -> bool {
    zip::ZipArchive::new(Cursor::new(d)).is_ok_and(|z| z.index_for_name(&String::from_utf8_lossy(nombre)).is_some())
}

/// docx / pptx / odt / odp: el texto, párrafo a párrafo (sin maquetación).
fn documento_zip(d: &[u8]) -> Previa {
    let Ok(mut z) = zip::ZipArchive::new(Cursor::new(d)) else { return Previa::Nada };
    let hay = |z: &zip::ZipArchive<Cursor<&[u8]>>, n: &str| z.index_for_name(n).is_some();
    let mut leer = |z: &mut zip::ZipArchive<Cursor<&[u8]>>, n: &str| -> Option<String> {
        let mut s = String::new();
        z.by_name(n).ok()?.take(32 << 20).read_to_string(&mut s).ok()?;
        Some(s)
    };
    let mime = leer(&mut z, "mimetype").unwrap_or_default();
    if hay(&z, "xl/workbook.xml") || hay(&z, "xl/workbook.bin") || mime.contains("spreadsheet") {
        return hojas(d).unwrap_or(Previa::Nada);
    }
    let mut out = Vec::new();
    if let Some(x) = leer(&mut z, "word/document.xml") {
        out = xml_a_texto(&x, "</w:p>");
    } else if hay(&z, "ppt/presentation.xml") {
        let mut n = 1;
        while let Some(x) = leer(&mut z, &format!("ppt/slides/slide{n}.xml")) {
            out.push(format!("══ {} {n} ══", tr("Slide", "Diapositiva")));
            out.extend(xml_a_texto(&x, "</a:p>"));
            out.push(String::new());
            n += 1;
            if n > 2000 {
                break;
            }
        }
    } else if mime.contains("opendocument") {
        if let Some(x) = leer(&mut z, "content.xml") {
            out = xml_a_texto(&x, "</text:p>");
        }
    } else {
        return Previa::Nada; // un ZIP cualquiera: ya se ve en el árbol de capas
    }
    if out.iter().all(|l| l.trim().is_empty()) {
        out = vec![tr("(the document has no text)", "(el documento no tiene texto)").into()];
    }
    Previa::Texto(out)
}

/// Quita las etiquetas XML dejando un salto de línea tras cada fin de párrafo.
fn xml_a_texto(x: &str, fin_parrafo: &str) -> Vec<String> {
    let x = x.replace(fin_parrafo, "\n").replace("<w:tab/>", "    ").replace("<w:br/>", "\n").replace("<text:line-break/>", "\n");
    let mut s = String::with_capacity(x.len() / 4);
    let mut dentro = false;
    for c in x.chars() {
        match c {
            '<' => dentro = true,
            '>' => dentro = false,
            _ if !dentro => s.push(c),
            _ => {}
        }
    }
    lineas(&s.replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", "\"").replace("&apos;", "'").replace("&amp;", "&"))
}

#[cfg(test)]
mod pruebas {
    use super::*;
    use std::io::Write;

    fn zip_con(archivos: &[(&str, &str)]) -> Vec<u8> {
        let mut w = zip::ZipWriter::new(Cursor::new(Vec::new()));
        for (n, c) in archivos {
            w.start_file(*n, zip::write::SimpleFileOptions::default()).unwrap();
            w.write_all(c.as_bytes()).unwrap();
        }
        w.finish().unwrap().into_inner()
    }

    #[test]
    fn imagen_png() {
        let mut png = Vec::new();
        image::RgbaImage::from_pixel(3, 2, image::Rgba([1, 2, 3, 255])).write_to(&mut Cursor::new(&mut png), image::ImageFormat::Png).unwrap();
        match de_bytes(&png) {
            Previa::Imagen { ancho: 3, alto: 2, rgba, info } => {
                assert_eq!(&rgba[..4], &[1, 2, 3, 255]);
                assert_eq!(info, "PNG · 3×2");
            }
            _ => panic!("no es imagen"),
        }
    }

    #[test]
    fn docx_y_pptx_a_texto() {
        let d = zip_con(&[("word/document.xml", "<w:p><w:r><w:t>Hola &amp; adiós</w:t></w:r></w:p><w:p><w:r><w:t>Dos</w:t></w:r></w:p>")]);
        let Previa::Texto(l) = de_bytes(&d) else { panic!() };
        assert_eq!(l, vec!["Hola & adiós", "Dos"]);
        let p = zip_con(&[("ppt/presentation.xml", ""), ("ppt/slides/slide1.xml", "<a:p><a:t>Título</a:t></a:p>")]);
        let Previa::Texto(l) = de_bytes(&p) else { panic!() };
        assert!(l.contains(&"Título".to_string()));
    }

    #[test]
    fn xlsx_a_tabla() {
        let d = zip_con(&[
            ("[Content_Types].xml", r#"<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/></Types>"#),
            ("_rels/.rels", r#"<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>"#),
            ("xl/workbook.xml", r#"<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Ventas" sheetId="1" r:id="rId1"/></sheets></workbook>"#),
            ("xl/_rels/workbook.xml.rels", r#"<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>"#),
            ("xl/worksheets/sheet1.xml", r#"<?xml version="1.0"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Mes</t></is></c><c r="B1"><v>42</v></c></row></sheetData></worksheet>"#),
        ]);
        let Previa::Texto(l) = de_bytes(&d) else { panic!("no es tabla") };
        assert!(l[0].contains("Ventas"), "{l:?}");
        assert_eq!(l[1], "Mes │ 42");
    }

    #[test]
    fn texto_binario_y_basura() {
        assert!(matches!(de_bytes(b"hola\nmundo"), Previa::Texto(l) if l.len() == 2));
        assert!(matches!(de_bytes(&[0, 1, 2, 3, 0, 0]), Previa::Nada));
        assert!(matches!(de_bytes(b"PK\x03\x04zzzz"), Previa::Nada));
        let _ = de_bytes(b"%PDF-1.4 basura");
        let _ = de_bytes(b"\x89PNG\r\n\x1a\n\0\0\0\rIHDR\xff\xff\xff\xff\xff\xff\xff\xff");
        let _ = de_bytes(&[0xD0, 0xCF, 0x11, 0xE0, 1, 2, 3]);
    }
}
