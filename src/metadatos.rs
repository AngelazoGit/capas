//! Metadatos de documentos y medios: leerlos y escribir una copia limpia.
//!
//! Formatos: JPEG, PNG y WebP (EXIF/GPS/XMP/comentarios), PDF (ficha Info y
//! paquete XMP), Office/OpenDocument (docProps, meta.xml) y MP3 (ID3).
//! Solo se leen bytes — nunca se ejecuta nada — y toda lectura va acotada:
//! los archivos vienen de fuentes no fiables. `limpiar` devuelve SIEMPRE una
//! copia nueva; el original no se toca.

use crate::idioma::tr;
use std::io::{Cursor, Read, Write};
use std::ops::Range;

pub struct Meta {
    pub clave: String,
    pub valor: String,
    /// Dato que identifica a una persona o un lugar (GPS, autor, nº de serie…).
    pub sensible: bool,
}

fn m(out: &mut Vec<Meta>, clave: &str, valor: impl Into<String>, sensible: bool) {
    let valor: String = valor.into().chars().filter(|c| !c.is_control()).take(300).collect();
    let valor = valor.trim().to_string();
    if !valor.is_empty() && out.len() < 400 {
        out.push(Meta { clave: clave.into(), valor, sensible });
    }
}

fn be16(d: &[u8], i: usize) -> usize {
    d.get(i..i + 2).map_or(0, |b| u16::from_be_bytes([b[0], b[1]]) as usize)
}
fn be32(d: &[u8], i: usize) -> usize {
    d.get(i..i + 4).map_or(0, |b| u32::from_be_bytes([b[0], b[1], b[2], b[3]]) as usize)
}
fn le32(d: &[u8], i: usize) -> usize {
    d.get(i..i + 4).map_or(0, |b| u32::from_le_bytes([b[0], b[1], b[2], b[3]]) as usize)
}
fn buscar(d: &[u8], aguja: &[u8], desde: usize) -> Option<usize> {
    if aguja.is_empty() || desde >= d.len() {
        return None;
    }
    d[desde..].windows(aguja.len()).position(|w| w == aguja).map(|p| p + desde)
}
fn latin1(b: &[u8]) -> String {
    b.iter().map(|&c| c as char).collect()
}
fn utf16(b: &[u8], be: bool) -> String {
    let u: Vec<u16> = b.chunks_exact(2).map(|c| if be { u16::from_be_bytes([c[0], c[1]]) } else { u16::from_le_bytes([c[0], c[1]]) }).collect();
    String::from_utf16_lossy(&u)
}

/// Lee los metadatos del archivo. Vacío si el formato no se reconoce o no lleva.
pub fn leer(d: &[u8]) -> Vec<Meta> {
    let mut out = Vec::new();
    if d.starts_with(&[0xFF, 0xD8]) {
        jpeg_leer(d, &mut out);
    } else if d.starts_with(b"\x89PNG\r\n\x1a\n") {
        png_leer(d, &mut out);
    } else if d.len() > 12 && &d[..4] == b"RIFF" && &d[8..12] == b"WEBP" {
        for (id, r) in riff(d) {
            match &id {
                b"EXIF" => { let x = &d[r]; tiff(x.strip_prefix(b"Exif\0\0").unwrap_or(x), &mut out) }
                b"XMP " => xmp(&d[r], &mut out),
                _ => {}
            }
        }
    } else if d.starts_with(b"%PDF-") {
        pdf_leer(d, &mut out);
    } else if d.starts_with(b"PK\x03\x04") {
        office_leer(d, &mut out);
    } else if d.starts_with(b"ID3") || (d.len() > 128 && &d[d.len() - 128..d.len() - 125] == b"TAG" && d[0] == 0xFF) {
        id3_leer(d, &mut out);
    }
    out
}

/// Copia sin metadatos + nota sobre el alcance. `None` si el formato no se
/// puede limpiar o no había nada que quitar.
pub fn limpiar(d: &[u8]) -> Option<(Vec<u8>, &'static str)> {
    let sin_perdida = tr("Metadata removed; image/audio data untouched (no quality loss).", "Metadatos eliminados; los datos de imagen/audio no se tocan (sin pérdida de calidad).");
    let r = if d.starts_with(&[0xFF, 0xD8]) {
        jpeg_limpiar(d).map(|v| (v, sin_perdida))
    } else if d.starts_with(b"\x89PNG\r\n\x1a\n") {
        png_limpiar(d).map(|v| (v, sin_perdida))
    } else if d.len() > 12 && &d[..4] == b"RIFF" && &d[8..12] == b"WEBP" {
        webp_limpiar(d).map(|v| (v, sin_perdida))
    } else if d.starts_with(b"%PDF-") {
        pdf_limpiar(d).map(|v| (v, tr("Info record and XMP packet blanked. Metadata inside embedded images, attachments or compressed objects may remain.", "Ficha Info y paquete XMP vaciados. Pueden quedar metadatos dentro de imágenes incrustadas, adjuntos u objetos comprimidos.")))
    } else if d.starts_with(b"PK\x03\x04") {
        office_limpiar(d).map(|v| (v, tr("Document properties emptied. Comment and tracked-change authors inside the document, and metadata of embedded images, may remain.", "Propiedades del documento vaciadas. Pueden quedar autores de comentarios y de control de cambios dentro del documento, y metadatos de imágenes incrustadas.")))
    } else if d.starts_with(b"ID3") || (d.len() > 128 && &d[d.len() - 128..d.len() - 125] == b"TAG" && d[0] == 0xFF) {
        id3_limpiar(d).map(|v| (v, sin_perdida))
    } else {
        None
    };
    r.filter(|(v, _)| v.as_slice() != d)
}

/// Dónde guardar la copia limpia: junto al original, sin pisar nada.
pub fn ruta_limpia(p: &std::path::Path) -> std::path::PathBuf {
    let base = p.file_stem().and_then(|s| s.to_str()).unwrap_or("archivo");
    let ext = p.extension().and_then(|s| s.to_str()).map(|e| format!(".{e}")).unwrap_or_default();
    let marca = tr("clean", "limpio");
    (0..1000)
        .map(|k| p.with_file_name(if k == 0 { format!("{base}.{marca}{ext}") } else { format!("{base}.{marca}{k}{ext}") }))
        .find(|c| !c.exists())
        .unwrap_or_else(|| p.with_file_name(format!("{base}.{marca}{ext}")))
}

/// Informe en texto (lo que se guarda como metadatos.txt y se ve en el visor).
pub fn informe(ms: &[Meta]) -> String {
    let ancho = ms.iter().map(|x| x.clave.chars().count()).max().unwrap_or(0).min(28);
    let mut s = String::new();
    for x in ms {
        s.push_str(&format!("{} {:<ancho$}  {}\n", if x.sensible { "⚠" } else { " " }, x.clave, x.valor));
    }
    if ms.iter().any(|x| x.sensible) {
        s.push_str(tr("\n⚠ = identifies a person, device or place\n", "\n⚠ = identifica a una persona, un dispositivo o un lugar\n"));
    }
    s
}

/// Resumen corto de lo sensible ("GPS, Author"), para la nota del bloque.
pub fn sensibles(ms: &[Meta]) -> String {
    let mut v: Vec<&str> = ms.iter().filter(|x| x.sensible).map(|x| x.clave.as_str()).collect();
    v.dedup();
    v.truncate(6);
    v.join(", ")
}

// ── TIFF/EXIF ───────────────────────────────────────────────────────────
fn tiff(t: &[u8], out: &mut Vec<Meta>) {
    let le = match t.get(..2) {
        Some(b"II") => true,
        Some(b"MM") => false,
        _ => return,
    };
    let u16_ = |i: usize| t.get(i..i + 2).map_or(0, |b| if le { u16::from_le_bytes([b[0], b[1]]) } else { u16::from_be_bytes([b[0], b[1]]) } as usize);
    let u32_ = |i: usize| t.get(i..i + 4).map_or(0, |b| if le { u32::from_le_bytes([b[0], b[1], b[2], b[3]]) } else { u32::from_be_bytes([b[0], b[1], b[2], b[3]]) } as usize);
    let rac = |i: usize| { let den = u32_(i + 4); if den == 0 { 0.0 } else { u32_(i) as f64 / den as f64 } };
    let mut gps: [Option<f64>; 2] = [None, None];
    let mut signo = [1.0f64, 1.0];
    // (desplazamiento del IFD, clase: 0 principal · 1 Exif · 2 GPS)
    let mut cola = vec![(u32_(4), 0u8)];
    let mut vueltas = 0;
    while let Some((off, clase)) = cola.pop() {
        vueltas += 1;
        if vueltas > 4 || off == 0 {
            continue;
        }
        for k in 0..u16_(off).min(256) {
            let e = off + 2 + k * 12;
            let (tag, tipo, n) = (u16_(e), u16_(e + 2), u32_(e + 4));
            let tam: usize = match tipo { 1 | 2 | 6 | 7 => 1, 3 | 8 => 2, 4 | 9 => 4, 5 | 10 => 8, _ => continue };
            let pos = if tam.saturating_mul(n) <= 4 { e + 8 } else { u32_(e + 8) };
            let texto = || t.get(pos..pos.saturating_add(n.min(300))).map(|b| latin1(b).trim_end_matches('\0').to_string()).unwrap_or_default();
            match (clase, tag) {
                (0, 0x8769) => cola.push((u32_(e + 8), 1)),
                (0, 0x8825) => cola.push((u32_(e + 8), 2)),
                (0, 0x010F) => m(out, tr("Camera make", "Marca de cámara"), texto(), false),
                (0, 0x0110) => m(out, tr("Camera model", "Modelo de cámara"), texto(), false),
                (0, 0x0131) => m(out, "Software", texto(), false),
                (0, 0x0132) => m(out, tr("Modified", "Modificado"), texto(), false),
                (0, 0x010E) => m(out, tr("Description", "Descripción"), texto(), false),
                (0, 0x013B) => m(out, tr("Author", "Autor"), texto(), true),
                (0, 0x8298) => m(out, "Copyright", texto(), true),
                (1, 0x9003) => m(out, tr("Taken", "Tomada"), texto(), false),
                (1, 0xA430) => m(out, tr("Camera owner", "Propietario de la cámara"), texto(), true),
                (1, 0xA431) => m(out, tr("Camera serial number", "Nº de serie de la cámara"), texto(), true),
                (1, 0xA434) => m(out, tr("Lens", "Objetivo"), texto(), false),
                (1, 0x8827) => m(out, "ISO", u16_(pos).to_string(), false),
                (1, 0x829A) => { let v = rac(pos); if v > 0.0 { m(out, tr("Exposure", "Exposición"), if v < 1.0 { format!("1/{:.0} s", 1.0 / v) } else { format!("{v:.1} s") }, false) } }
                (1, 0x829D) => m(out, tr("Aperture", "Apertura"), format!("f/{:.1}", rac(pos)), false),
                (1, 0x920A) => m(out, tr("Focal length", "Distancia focal"), format!("{:.0} mm", rac(pos)), false),
                (2, 1) | (2, 3) => { if matches!(t.get(pos), Some(b'S') | Some(b'W')) { signo[(tag / 2) as usize] = -1.0 } }
                (2, 2) | (2, 4) if n == 3 => gps[tag / 2 - 1] = Some(rac(pos) + rac(pos + 8) / 60.0 + rac(pos + 16) / 3600.0),
                (2, 6) => m(out, tr("GPS altitude", "Altitud GPS"), format!("{:.0} m", rac(pos)), true),
                _ => {}
            }
        }
    }
    if let [Some(la), Some(lo)] = gps {
        m(out, tr("GPS location", "Ubicación GPS"), format!("{:.6}, {:.6}", la * signo[0], lo * signo[1]), true);
    }
}

/// Campos habituales de un paquete XMP (texto XML).
fn xmp(b: &[u8], out: &mut Vec<Meta>) {
    let s = String::from_utf8_lossy(&b[..b.len().min(256 << 10)]);
    for (tag, clave, sens) in [
        ("xmp:CreatorTool", "XMP · Software", false),
        ("pdf:Producer", "XMP · Producer", false),
        ("xmp:CreateDate", tr("XMP · Created", "XMP · Creado"), false),
        ("xmp:ModifyDate", tr("XMP · Modified", "XMP · Modificado"), false),
        ("dc:creator", tr("XMP · Author", "XMP · Autor"), true),
        ("photoshop:AuthorsPosition", tr("XMP · Author's position", "XMP · Cargo del autor"), true),
        ("xmpMM:DocumentID", tr("XMP · Document ID", "XMP · ID de documento"), true),
    ] {
        if let Some(v) = xml_valor(&s, tag) {
            m(out, clave, v, sens);
        }
    }
    if out.iter().all(|x| !x.clave.starts_with("XMP")) {
        m(out, "XMP", tfmt_bytes(b.len()), false);
    }
}
fn tfmt_bytes(n: usize) -> String {
    format!("{} ({n} bytes)", tr("present", "presente"))
}

/// Valor de `<tag …>texto</tag>` o del atributo `tag="texto"`, sin etiquetas internas.
fn xml_valor(s: &str, tag: &str) -> Option<String> {
    if let Some(i) = s.find(&format!("<{tag}")) {
        let resto = &s[i..];
        let ini = resto.find('>')? + 1;
        if !resto[..ini].ends_with("/>") {
            let fin = resto.find(&format!("</{tag}>"))?;
            let mut v = String::new();
            let mut dentro = false;
            for c in resto.get(ini..fin)?.chars() {
                match c { '<' => dentro = true, '>' => dentro = false, _ if !dentro => v.push(c), _ => {} }
            }
            let v = v.replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", "\"");
            let v = v.split_whitespace().collect::<Vec<_>>().join(" ");
            if !v.is_empty() {
                return Some(v);
            }
        }
    }
    let i = s.find(&format!("{tag}=\""))? + tag.len() + 2;
    let fin = s[i..].find('"')?;
    Some(s[i..i + fin].to_string()).filter(|v| !v.is_empty())
}

// ── JPEG ────────────────────────────────────────────────────────────────
/// Segmentos de cabecera: (marcador, rango completo incluido FF xx). El último
/// valor devuelto es dónde empieza el resto (SOS + datos de imagen).
fn jpeg_segmentos(d: &[u8]) -> (Vec<(u8, Range<usize>)>, usize) {
    let (mut v, mut i) = (Vec::new(), 2);
    while i + 4 <= d.len() && d[i] == 0xFF && v.len() < 2000 {
        let mk = d[i + 1];
        if mk == 0xDA {
            break;
        }
        if mk == 0xFF {
            i += 1; // relleno
            continue;
        }
        let n = be16(d, i + 2);
        if n < 2 || i + 2 + n > d.len() {
            break;
        }
        v.push((mk, i..i + 2 + n));
        i += 2 + n;
    }
    (v, i)
}
const XMP_JPEG: &[u8] = b"http://ns.adobe.com/xap/1.0/\0";
fn jpeg_leer(d: &[u8], out: &mut Vec<Meta>) {
    for (mk, r) in jpeg_segmentos(d).0 {
        let s = &d[r.start + 4..r.end];
        match mk {
            0xE1 if s.starts_with(b"Exif\0\0") => tiff(&s[6..], out),
            0xE1 if s.starts_with(XMP_JPEG) => xmp(&s[XMP_JPEG.len()..], out),
            0xED => m(out, "IPTC / Photoshop", tfmt_bytes(s.len()), true),
            0xFE => m(out, tr("Comment", "Comentario"), latin1(s), false),
            _ => {}
        }
    }
}
fn jpeg_limpiar(d: &[u8]) -> Option<Vec<u8>> {
    let (segs, resto) = jpeg_segmentos(d);
    let mut o = vec![0xFF, 0xD8];
    for (mk, r) in segs {
        let s = &d[r.start + 4..r.end];
        // Se conservan el perfil de color (ICC) y el marcador Adobe: afectan a cómo se ve.
        let fuera = mk == 0xFE || ((0xE1..=0xEF).contains(&mk) && !s.starts_with(b"ICC_PROFILE") && !(mk == 0xEE && s.starts_with(b"Adobe")));
        if !fuera {
            o.extend_from_slice(&d[r]);
        }
    }
    o.extend_from_slice(d.get(resto..)?);
    Some(o)
}

// ── PNG ─────────────────────────────────────────────────────────────────
fn png_trozos(d: &[u8]) -> Vec<([u8; 4], Range<usize>)> {
    let (mut v, mut i) = (Vec::new(), 8);
    while i + 12 <= d.len() && v.len() < 100_000 {
        let n = be32(d, i);
        if i + 12 + n > d.len() {
            break;
        }
        v.push(([d[i + 4], d[i + 5], d[i + 6], d[i + 7]], i..i + 12 + n));
        i += 12 + n;
    }
    v
}
fn png_leer(d: &[u8], out: &mut Vec<Meta>) {
    for (id, r) in png_trozos(d) {
        let s = &d[r.start + 8..r.end - 4];
        match &id {
            b"tEXt" | b"iTXt" | b"zTXt" => {
                let fin = s.iter().position(|&c| c == 0).unwrap_or(s.len());
                let clave = latin1(&s[..fin.min(79)]);
                let valor = match &id {
                    b"tEXt" => latin1(s.get(fin + 1..).unwrap_or(&[])),
                    b"iTXt" if s.get(fin + 1) == Some(&0) => {
                        // clave\0 comp método idioma\0 clave_traducida\0 texto
                        let r = s.get(fin + 3..).unwrap_or(&[]);
                        let mut it = r.splitn(3, |&c| c == 0);
                        (it.next(), it.next());
                        String::from_utf8_lossy(it.next().unwrap_or(&[])).into_owned()
                    }
                    _ => tr("(compressed text)", "(texto comprimido)").into(),
                };
                if clave.contains("XMP") { xmp(valor.as_bytes(), out) } else { let sens = matches!(clave.as_str(), "Author" | "Copyright"); m(out, &clave, valor, sens) }
            }
            b"eXIf" => tiff(s, out),
            b"tIME" if s.len() == 7 => m(out, tr("Modified", "Modificado"), format!("{:04}-{:02}-{:02} {:02}:{:02}:{:02}", be16(s, 0), s[2], s[3], s[4], s[5], s[6]), false),
            _ => {}
        }
    }
}
fn png_limpiar(d: &[u8]) -> Option<Vec<u8>> {
    let mut o = d[..8].to_vec();
    let trozos = png_trozos(d);
    if trozos.last().map(|t| &t.0) != Some(b"IEND") {
        return None; // truncado o raro: mejor no tocarlo
    }
    for (id, r) in trozos {
        if !matches!(&id, b"tEXt" | b"iTXt" | b"zTXt" | b"eXIf" | b"tIME") {
            o.extend_from_slice(&d[r]);
        }
    }
    Some(o)
}

// ── WebP (RIFF) ─────────────────────────────────────────────────────────
/// Trozos RIFF: (id, rango de los datos).
fn riff(d: &[u8]) -> Vec<([u8; 4], Range<usize>)> {
    let (mut v, mut i) = (Vec::new(), 12);
    while i + 8 <= d.len() && v.len() < 10_000 {
        let n = le32(d, i + 4);
        if i + 8 + n > d.len() {
            break;
        }
        v.push(([d[i], d[i + 1], d[i + 2], d[i + 3]], i + 8..i + 8 + n));
        i += 8 + n + (n & 1);
    }
    v
}
fn webp_limpiar(d: &[u8]) -> Option<Vec<u8>> {
    let mut o = d[..12].to_vec();
    let trozos = riff(d);
    if trozos.last().is_none_or(|(_, r)| r.end + (r.len() & 1) < d.len()) {
        return None; // truncado o raro: copiarlo a medias perdería datos
    }
    for (id, r) in trozos {
        if matches!(&id, b"EXIF" | b"XMP ") {
            continue;
        }
        o.extend_from_slice(&id);
        o.extend_from_slice(&(r.len() as u32).to_le_bytes());
        let ini = o.len();
        o.extend_from_slice(&d[r.clone()]);
        if &id == b"VP8X" && r.len() > 0 {
            o[ini] &= !0x0C; // quita los indicadores de EXIF y XMP
        }
        if r.len() & 1 == 1 {
            o.push(0);
        }
    }
    let n = (o.len() - 8) as u32;
    o[4..8].copy_from_slice(&n.to_le_bytes());
    Some(o)
}

// ── MP3 (ID3) ───────────────────────────────────────────────────────────
fn syncsafe(d: &[u8], i: usize) -> usize {
    d.get(i..i + 4).map_or(0, |b| b.iter().fold(0usize, |a, &x| (a << 7) | (x & 0x7F) as usize))
}
fn id3_texto(b: &[u8]) -> String {
    match b.split_first() {
        Some((1, r)) => { let be = r.starts_with(&[0xFE, 0xFF]); utf16(r.get(2..).unwrap_or(&[]), be) }
        Some((2, r)) => utf16(r, true),
        Some((3, r)) => String::from_utf8_lossy(r).into_owned(),
        Some((_, r)) => latin1(r),
        None => String::new(),
    }
}
fn id3_leer(d: &[u8], out: &mut Vec<Meta>) {
    if d.starts_with(b"ID3") && d.len() > 10 {
        let (ver, fin) = (d[3], (10 + syncsafe(d, 6)).min(d.len()));
        let mut i = 10;
        while ver >= 3 && i + 10 <= fin && out.len() < 100 {
            let id = &d[i..i + 4];
            let n = if ver == 4 { syncsafe(d, i + 4) } else { be32(d, i + 4) };
            if id[0] == 0 || n == 0 || i + 10 + n > fin {
                break;
            }
            let cuerpo = &d[i + 10..i + 10 + n];
            let (clave, sens) = match id {
                b"TIT2" => (tr("Title", "Título"), false),
                b"TPE1" => (tr("Artist", "Artista"), false),
                b"TALB" => (tr("Album", "Álbum"), false),
                b"TDRC" | b"TYER" => (tr("Year", "Año"), false),
                b"TENC" => (tr("Encoded by", "Codificado por"), true),
                b"TSSE" => (tr("Encoder", "Codificador"), false),
                b"TCOP" => ("Copyright", true),
                b"TOWN" => (tr("Owner", "Propietario"), true),
                _ => ("", false),
            };
            match id {
                _ if !clave.is_empty() => m(out, clave, id3_texto(cuerpo), sens),
                b"COMM" => m(out, tr("Comment", "Comentario"), id3_texto(&[&cuerpo[..1], cuerpo.get(4..).unwrap_or(&[])].concat()), false),
                b"APIC" => m(out, tr("Cover art", "Carátula"), format!("{n} bytes"), false),
                b"PRIV" | b"GEOB" | b"UFID" => m(out, tr("Private data", "Datos privados"), format!("{} · {n} bytes", latin1(id)), true),
                _ => {}
            }
            i += 10 + n;
        }
        if out.is_empty() {
            m(out, "ID3v2", tfmt_bytes(fin), false);
        }
    }
    if d.len() > 128 && &d[d.len() - 128..d.len() - 125] == b"TAG" {
        let t = &d[d.len() - 128..];
        for (clave, r) in [(tr("Title", "Título"), 3..33), (tr("Artist", "Artista"), 33..63), (tr("Album", "Álbum"), 63..93), (tr("Comment", "Comentario"), 97..127)] {
            if !out.iter().any(|x| x.clave == clave) {
                m(out, clave, latin1(&t[r]).trim_end_matches(['\0', ' ']), false);
            }
        }
    }
}
fn id3_limpiar(d: &[u8]) -> Option<Vec<u8>> {
    let mut ini = 0;
    if d.starts_with(b"ID3") && d.len() > 10 {
        ini = 10 + syncsafe(d, 6) + if d[5] & 0x10 != 0 { 10 } else { 0 };
    }
    let mut fin = d.len();
    if fin >= ini + 128 && &d[fin - 128..fin - 125] == b"TAG" {
        fin -= 128;
    }
    d.get(ini..fin).map(|x| x.to_vec())
}

// ── PDF ─────────────────────────────────────────────────────────────────
const PDF_CLAVES: [(&str, bool); 8] = [("Title", false), ("Author", true), ("Subject", false), ("Keywords", false), ("Creator", false), ("Producer", false), ("CreationDate", false), ("ModDate", false)];

/// Cadenas de la(s) ficha(s) Info: (clave, valor decodificado, rango del
/// contenido entre los delimitadores, ¿hexadecimal?).
fn pdf_info(d: &[u8]) -> Vec<(&'static str, bool, String, Range<usize>, bool)> {
    let mut v = Vec::new();
    let mut desde = 0;
    let mut vistos = Vec::new();
    while let Some(p) = buscar(d, b"/Info", desde) {
        desde = p + 5;
        // "/Info 12 0 R"
        let resto = latin1(&d[p + 5..(p + 40).min(d.len())]);
        let mut it = resto.split_whitespace();
        let (Some(Ok(n)), Some(Ok(g)), true) = (it.next().map(|x| x.parse::<u32>()), it.next().map(|x| x.parse::<u32>()), it.next().is_some_and(|x| x.starts_with('R'))) else { continue };
        if vistos.contains(&n) || vistos.len() > 16 {
            continue;
        }
        vistos.push(n);
        let cab = format!("{n} {g} obj");
        let mut o = 0;
        while let Some(q) = buscar(d, cab.as_bytes(), o) {
            o = q + cab.len();
            if q > 0 && d[q - 1].is_ascii_digit() {
                continue; // era "112 0 obj", no "12 0 obj"
            }
            let fin = buscar(d, b"endobj", o).unwrap_or(d.len()).min(o + (64 << 10));
            for (clave, sens) in PDF_CLAVES {
                let k = format!("/{clave}");
                let Some(mut i) = buscar(&d[..fin], k.as_bytes(), o).map(|x| x + k.len()) else { continue };
                while d.get(i).is_some_and(|c| c.is_ascii_whitespace()) {
                    i += 1;
                }
                match d.get(i) {
                    Some(b'(') => {
                        let (mut j, mut prof, mut crudo) = (i + 1, 1, Vec::new());
                        while j < fin {
                            match d[j] {
                                b'\\' if j + 1 < fin => { j += 1; crudo.push(match d[j] { b'n' => b'\n', b'r' => b'\r', b't' => b'\t', c => c }) }
                                b'(' => { prof += 1; crudo.push(b'(') }
                                b')' => { prof -= 1; if prof == 0 { break } crudo.push(b')') }
                                c => crudo.push(c),
                            }
                            j += 1;
                        }
                        if j < fin {
                            v.push((clave, sens, pdf_texto(&crudo), i + 1..j, false));
                        }
                    }
                    Some(b'<') if d.get(i + 1) != Some(&b'<') => {
                        let Some(j) = buscar(&d[..fin], b">", i) else { continue };
                        let hex: Vec<u8> = d[i + 1..j].iter().filter(|c| c.is_ascii_hexdigit()).copied().collect();
                        let crudo: Vec<u8> = hex.chunks(2).filter_map(|c| u8::from_str_radix(&latin1(c), 16).ok()).collect();
                        v.push((clave, sens, pdf_texto(&crudo), i + 1..j, true));
                    }
                    _ => {}
                }
            }
        }
    }
    v
}
fn pdf_texto(b: &[u8]) -> String {
    if b.starts_with(&[0xFE, 0xFF]) { utf16(&b[2..], true) } else { latin1(b) }
}
fn pdf_xmp(d: &[u8]) -> Option<Range<usize>> {
    let a = buscar(d, b"<?xpacket begin", 0)?;
    let ini = buscar(d, b"?>", a)? + 2;
    let fin = buscar(d, b"<?xpacket end", ini)?;
    Some(ini..fin)
}
fn pdf_leer(d: &[u8], out: &mut Vec<Meta>) {
    if buscar(d, b"/Encrypt", d.len().saturating_sub(4096)).is_some() {
        m(out, "PDF", tr("encrypted: metadata not readable", "cifrado: metadatos no legibles"), false);
        return;
    }
    for (clave, sens, valor, _, _) in pdf_info(d) {
        if !out.iter().any(|x| x.clave == clave && x.valor == valor.trim()) {
            m(out, clave, valor, sens);
        }
    }
    if let Some(r) = pdf_xmp(d) {
        xmp(&d[r], out);
    }
}
fn pdf_limpiar(d: &[u8]) -> Option<Vec<u8>> {
    if buscar(d, b"/Encrypt", d.len().saturating_sub(4096)).is_some() {
        return None; // cifrado: las cadenas son texto cifrado, pisarlas lo rompería
    }
    // Se escribe encima sin mover ni un byte: las tablas de referencias siguen valiendo.
    let mut o = d.to_vec();
    for (_, _, _, r, hex) in pdf_info(d) {
        o[r].fill(if hex { b'0' } else { b' ' });
    }
    if let Some(r) = pdf_xmp(d) {
        const VACIO: &[u8] = b"<x:xmpmeta xmlns:x=\"adobe:ns:meta/\"/>";
        if r.len() >= VACIO.len() {
            o[r.clone()].fill(b' ');
            o[r.start..r.start + VACIO.len()].copy_from_slice(VACIO);
        }
    }
    Some(o)
}

// ── Office (OOXML) y OpenDocument: son ZIP ──────────────────────────────
const OFFICE: [(&str, &str); 4] = [
    ("docProps/core.xml", "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\n<cp:coreProperties xmlns:cp=\"http://schemas.openxmlformats.org/package/2006/metadata/core-properties\" xmlns:dc=\"http://purl.org/dc/elements/1.1/\" xmlns:dcterms=\"http://purl.org/dc/terms/\" xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\"/>"),
    ("docProps/app.xml", "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\n<Properties xmlns=\"http://schemas.openxmlformats.org/officeDocument/2006/extended-properties\"/>"),
    ("docProps/custom.xml", "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\n<Properties xmlns=\"http://schemas.openxmlformats.org/officeDocument/2006/custom-properties\" xmlns:vt=\"http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes\"/>"),
    ("meta.xml", "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<office:document-meta xmlns:office=\"urn:oasis:names:tc:opendocument:xmlns:office:1.0\" office:version=\"1.2\"><office:meta/></office:document-meta>"),
];
fn office_leer(d: &[u8], out: &mut Vec<Meta>) {
    let Ok(mut z) = zip::ZipArchive::new(Cursor::new(d)) else { return };
    let mut xml = |nombre: &str| -> Option<String> {
        let mut s = String::new();
        z.by_name(nombre).ok()?.take(1 << 20).read_to_string(&mut s).ok()?;
        Some(s)
    };
    let campos: [(&str, &[(&str, &str, bool)]); 3] = [
        ("docProps/core.xml", &[("dc:title", tr("Title", "Título"), false), ("dc:creator", tr("Author", "Autor"), true), ("cp:lastModifiedBy", tr("Last modified by", "Última modificación por"), true),
            ("dcterms:created", tr("Created", "Creado"), false), ("dcterms:modified", tr("Modified", "Modificado"), false), ("cp:revision", tr("Revision", "Revisión"), false)]),
        ("docProps/app.xml", &[("Application", tr("Application", "Aplicación"), false), ("AppVersion", tr("App version", "Versión"), false), ("Company", tr("Company", "Empresa"), true),
            ("Manager", tr("Manager", "Responsable"), true), ("Template", tr("Template", "Plantilla"), false), ("TotalTime", tr("Editing time (min)", "Tiempo de edición (min)"), false)]),
        ("meta.xml", &[("dc:title", tr("Title", "Título"), false), ("meta:initial-creator", tr("Author", "Autor"), true), ("dc:creator", tr("Last modified by", "Última modificación por"), true),
            ("meta:creation-date", tr("Created", "Creado"), false), ("dc:date", tr("Modified", "Modificado"), false), ("meta:generator", tr("Application", "Aplicación"), false)]),
    ];
    for (archivo, lista) in campos {
        if let Some(s) = xml(archivo) {
            for (tag, clave, sens) in lista {
                if let Some(v) = xml_valor(&s, tag) {
                    m(out, clave, v, *sens);
                }
            }
        }
    }
}
fn office_limpiar(d: &[u8]) -> Option<Vec<u8>> {
    let mut z = zip::ZipArchive::new(Cursor::new(d)).ok()?;
    let odf = z.index_for_name("mimetype").is_some();
    let toca = |n: &str| OFFICE.iter().find(|(o, _)| *o == n && (odf || n != "meta.xml"));
    if !z.file_names().any(|n| toca(n).is_some()) || z.len() > 20_000 {
        return None; // un ZIP cualquiera (apk, jar…): no es un documento
    }
    let mut w = zip::ZipWriter::new(Cursor::new(Vec::new()));
    for i in 0..z.len() {
        let f = z.by_index_raw(i).ok()?;
        match toca(f.name()) {
            Some((n, vacio)) => {
                drop(f);
                w.start_file(*n, zip::write::SimpleFileOptions::default()).ok()?;
                w.write_all(vacio.as_bytes()).ok()?;
            }
            None => w.raw_copy_file(f).ok()?, // tal cual: mismo orden y compresión
        }
    }
    Some(w.finish().ok()?.into_inner())
}

#[cfg(test)]
mod pruebas {
    use super::*;

    /// TIFF little-endian con Artist + GPS (40°25'N 3°42'W).
    fn exif() -> Vec<u8> {
        let mut t = b"II*\0\x08\0\0\0".to_vec();
        let e = |tag: u16, tipo: u16, n: u32, v: u32| [tag.to_le_bytes().to_vec(), tipo.to_le_bytes().to_vec(), n.to_le_bytes().to_vec(), v.to_le_bytes().to_vec()].concat();
        t.extend(2u16.to_le_bytes()); // IFD0 en 8: 2 entradas -> acaba en 8+2+24+4 = 38
        t.extend(e(0x013B, 2, 4, u32::from_le_bytes(*b"Ana\0")));
        t.extend(e(0x8825, 4, 1, 38));
        t.extend(0u32.to_le_bytes());
        t.extend(4u16.to_le_bytes()); // IFD GPS en 38: 4 entradas -> datos en 38+2+48+4 = 92
        t.extend(e(1, 2, 2, b'N' as u32));
        t.extend(e(2, 5, 3, 92));
        t.extend(e(3, 2, 2, b'W' as u32));
        t.extend(e(4, 5, 3, 116));
        t.extend(0u32.to_le_bytes());
        for (a, b) in [(40u32, 1u32), (25, 1), (0, 1), (3, 1), (42, 1), (0, 1)] {
            t.extend(a.to_le_bytes());
            t.extend(b.to_le_bytes());
        }
        t
    }
    fn jpeg() -> Vec<u8> {
        let ex = [b"Exif\0\0".to_vec(), exif()].concat();
        let mut j = vec![0xFF, 0xD8, 0xFF, 0xE0, 0, 4, b'J', b'F', 0xFF, 0xE1];
        j.extend(((ex.len() + 2) as u16).to_be_bytes());
        j.extend(ex);
        j.extend([0xFF, 0xFE, 0, 4, b'h', b'i', 0xFF, 0xDA, 0, 2, 1, 2, 3, 0xFF, 0xD9]);
        j
    }

    #[test]
    fn jpeg_lee_gps_y_autor_y_los_quita() {
        let j = jpeg();
        let ms = leer(&j);
        assert!(ms.iter().any(|x| x.sensible && x.valor == "Ana"), "{}", informe(&ms));
        assert!(ms.iter().any(|x| x.valor == "40.416667, -3.700000"), "{}", informe(&ms));
        let (limpio, _) = limpiar(&j).unwrap();
        assert!(leer(&limpio).is_empty());
        assert!(limpio.ends_with(&[0xFF, 0xDA, 0, 2, 1, 2, 3, 0xFF, 0xD9])); // la imagen sigue igual
        assert!(limpio.starts_with(&[0xFF, 0xD8, 0xFF, 0xE0])); // JFIF conservado
        assert!(limpiar(&limpio).is_none()); // ya no hay nada que quitar
    }

    #[test]
    fn png_texto_y_exif() {
        let trozo = |id: &[u8; 4], c: &[u8]| [(c.len() as u32).to_be_bytes().to_vec(), id.to_vec(), c.to_vec(), vec![0; 4]].concat();
        let p = [b"\x89PNG\r\n\x1a\n".to_vec(), trozo(b"IHDR", &[0; 13]), trozo(b"tEXt", b"Author\0Ana"), trozo(b"eXIf", &exif()), trozo(b"IDAT", b"x"), trozo(b"IEND", b"")].concat();
        let ms = leer(&p);
        assert!(ms.iter().any(|x| x.clave == "Author" && x.sensible));
        assert!(ms.iter().any(|x| x.valor.starts_with("40.41")));
        let (l, _) = limpiar(&p).unwrap();
        assert!(leer(&l).is_empty());
        assert_eq!(png_trozos(&l).len(), 3);
    }

    #[test]
    fn pdf_info_en_sitio() {
        let p = b"%PDF-1.4\n1 0 obj\n<< /Title (Informe \\(v2\\)) /Author <FEFF0041006E0061> /Producer (Word) >>\nendobj\ntrailer\n<< /Info 1 0 R >>\n%%EOF".to_vec();
        let ms = leer(&p);
        assert!(ms.iter().any(|x| x.clave == "Title" && x.valor == "Informe (v2)"), "{}", informe(&ms));
        assert!(ms.iter().any(|x| x.clave == "Author" && x.valor == "Ana" && x.sensible));
        let (l, _) = limpiar(&p).unwrap();
        assert_eq!(l.len(), p.len()); // mismos desplazamientos
        assert!(leer(&l).is_empty());
    }

    #[test]
    fn office_vacia_propiedades() {
        let mut w = zip::ZipWriter::new(Cursor::new(Vec::new()));
        let o = zip::write::SimpleFileOptions::default();
        w.start_file("word/document.xml", o).unwrap();
        w.write_all(b"<w:document/>").unwrap();
        w.start_file("docProps/core.xml", o).unwrap();
        w.write_all(b"<cp:coreProperties><dc:creator>Ana P&amp;G</dc:creator><cp:lastModifiedBy>Luis</cp:lastModifiedBy></cp:coreProperties>").unwrap();
        let d = w.finish().unwrap().into_inner();
        let ms = leer(&d);
        assert!(ms.iter().any(|x| x.valor == "Ana P&G" && x.sensible));
        let (l, _) = limpiar(&d).unwrap();
        assert!(leer(&l).is_empty());
        let mut z = zip::ZipArchive::new(Cursor::new(l)).unwrap();
        let mut s = String::new();
        z.by_name("word/document.xml").unwrap().read_to_string(&mut s).unwrap();
        assert_eq!(s, "<w:document/>");
    }

    #[test]
    fn mp3_id3() {
        let cuadro = [b"TPE1".to_vec(), 4u32.to_be_bytes().to_vec(), vec![0, 0], b"\x03Ana".to_vec()].concat();
        let mut d = [b"ID3\x03\0\0".to_vec(), vec![0, 0, 0, cuadro.len() as u8], cuadro, vec![0xFF, 0xFB, 1, 2]].concat();
        d.extend([b"TAG".to_vec(), vec![0; 125]].concat());
        assert!(leer(&d).iter().any(|x| x.valor == "Ana"));
        assert_eq!(limpiar(&d).unwrap().0, vec![0xFF, 0xFB, 1, 2]);
    }

    #[test]
    fn no_toca_lo_que_no_debe() {
        // ZIP cualquiera con un meta.xml (no es OpenDocument: no lleva "mimetype")
        let mut w = zip::ZipWriter::new(Cursor::new(Vec::new()));
        w.start_file("meta.xml", zip::write::SimpleFileOptions::default()).unwrap();
        w.write_all(b"<datos-del-juego/>").unwrap();
        assert!(limpiar(&w.finish().unwrap().into_inner()).is_none());
        // WebP truncado, PDF cifrado y binario que acaba en "TAG…"
        assert!(limpiar(b"RIFF\x20\0\0\0WEBPEXIF\x04\0\0\0abcdVP8 \xff\0\0\0xx").is_none());
        assert!(limpiar(b"%PDF-1.4\n1 0 obj << /Author (Ana) >> endobj trailer << /Info 1 0 R /Encrypt 2 0 R >>").is_none());
        assert!(limpiar(&[vec![1u8; 200], b"TAG".to_vec(), vec![0; 125]].concat()).is_none());
    }

    #[test]
    fn basura_no_revienta() {
        for cab in [&[0xFF, 0xD8, 0xFF, 0xE1, 0xFF, 0xFF][..], b"\x89PNG\r\n\x1a\n\xff\xff\xff\xff", b"RIFF\xff\xff\xff\xffWEBPEXIF\xff\xff\xff\xff", b"%PDF-1.4 /Info 1 0 R 1 0 obj /Author (", b"ID3\x04\0\0\x7f\x7f\x7f\x7fTIT2", b"PK\x03\x04zzzz"] {
            let _ = leer(cab);
            let _ = limpiar(cab);
        }
        let mut t = exif();
        for i in 0..t.len() {
            let v = t[i];
            t[i] = 0xFF;
            tiff(&t, &mut Vec::new());
            t[i] = v;
        }
    }
}
