#!/usr/bin/env python3
"""Prepara una narración (voz en off) para un video narrado. No usa ffmpeg del sistema.

Uso:  python narracion.py <carpeta del video> <narración.wav|.mp3|.m4a> [--modelo medium] [--correcciones correcciones.json]

1. Transcribe con tiempos por palabra (faster-whisper, local; mismo Python que camara.py).
2. Ajusta inicios y finales de palabra a los arranques y cortes reales de la voz (energía del audio): Whisper se
   desvía hasta ±0,3 s y eso se nota en los subtítulos y en los cortes.
3. Aplica correcciones (archivo JSON opcional, o "correcciones" dentro de video.json → narracion):
     { "cambiar": {"picado": "pecado"}, "unir": [["25", "-8", "25:8"]], "insertar": [{"despues": "Éxodo", "w": "40", "s": 12.3, "e": 12.6}] }
4. Copia la narración a public/ y escribe narracion.json: { archivo, duracion, palabras: [{w,s,e}], voz: [[a,b]] }.
Imprime la transcripción con tiempos: con ella se eligen las anclas («frase con la que empieza cada escena»).
Si ya existe narracion.json, --solo-correcciones vuelve a aplicar correcciones sin transcribir otra vez.
"""
import argparse, json, shutil, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from camara import audio_16k  # noqa: E402


def transcribir(x, modelo):
    from faster_whisper import WhisperModel
    print("→ Transcribiendo (la primera vez descarga el modelo, ~1,5 GB)…", flush=True)
    m = WhisperModel(modelo, device="cpu", compute_type="int8")
    segs, _ = m.transcribe(x, language="es", word_timestamps=True, vad_filter=True)
    return [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(min(w.end, w.start + 0.95), 3)} for sg in segs for w in sg.words if w.word.strip()]


def regiones_voz(x, umbral=-40.0):
    """Tramos con voz por energía (ventanas de 10 ms): cierra huecos < 120 ms y descarta tramos < 80 ms."""
    import numpy as np
    hop = 160
    n = len(x) // hop
    db = 20 * np.log10(np.sqrt((x[: n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-9)
    sp = db > umbral
    regs, i = [], 0
    while i < n:
        if sp[i]:
            j = i
            while j < n and (sp[j] or (j + 12 < n and sp[j:j + 12].any())):
                j += 1
            if j - i >= 8:
                regs.append((i / 100, j / 100))
            i = j
        else:
            i += 1
    return regs


def ajustar(words, regs):
    """Pega el inicio de la palabra más cercana a cada arranque de voz, y el corte a la última palabra que empieza
    antes de que la voz se detenga (si no, el final de frase cae en la palabra equivocada)."""
    if not words:
        return
    for on, off in regs:
        k = min(range(len(words)), key=lambda q: abs(words[q]["s"] - on))
        if abs(words[k]["s"] - on) <= 0.45:
            words[k]["s"] = round(on, 2)
            if k > 0 and words[k - 1]["e"] > on:
                words[k - 1]["e"] = round(on, 2)
            if words[k]["e"] <= words[k]["s"]:
                words[k]["e"] = round(on + 0.15, 2)
        antes = [q for q in range(len(words)) if words[q]["s"] < off - 0.05]
        if antes and abs(words[antes[-1]]["e"] - off) <= 0.7:
            words[antes[-1]]["e"] = round(off, 2)


def corregir(words, c):
    if not c:
        return words
    cambiar = c.get("cambiar", {})
    words = [{**w, "w": cambiar.get(w["w"], w["w"])} for w in words]
    for a, b, junta in c.get("unir", []):
        out, i = [], 0
        while i < len(words):
            if i + 1 < len(words) and words[i]["w"] == a and words[i + 1]["w"] == b:
                out.append({"w": junta, "s": words[i]["s"], "e": words[i + 1]["e"]})
                i += 2
            else:
                out.append(words[i])
                i += 1
        words = out
    for ins in c.get("insertar", []):
        k = next((i for i, w in enumerate(words) if w["w"] == ins["despues"] and w["s"] <= ins["s"] + 2), None)
        if k is None:
            print(f"⚠️  insertar: no encontré «{ins['despues']}»")
            continue
        words.insert(k + 1, {"w": ins["w"], "s": ins["s"], "e": ins["e"]})
    return words


def imprimir(words):
    linea, t0 = [], None
    for w in words:
        t0 = w["s"] if t0 is None else t0
        linea.append(w["w"])
        if w["w"][-1:] in ".?!" or len(linea) >= 12:
            print(f"[{t0:7.2f}–{w['e']:7.2f}] {' '.join(linea)}")
            linea, t0 = [], None
    if linea:
        print(f"[{t0:7.2f}–{words[-1]['e']:7.2f}] {' '.join(linea)}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("carpeta"); ap.add_argument("audio", nargs="?")
    ap.add_argument("--modelo", default="medium")
    ap.add_argument("--correcciones", default="")
    ap.add_argument("--umbral", type=float, default=-40.0, help="dB a partir de los que se considera voz")
    ap.add_argument("--solo-correcciones", action="store_true")
    a = ap.parse_args()
    dirp = Path(a.carpeta).expanduser().resolve()
    if not (dirp / "video.json").exists():
        sys.exit(f"❌ No encuentro video.json en {dirp}")
    v = json.loads((dirp / "video.json").read_text(encoding="utf8"))
    corr = (v.get("narracion") or {}).get("correcciones") or {}
    if a.correcciones:
        corr = json.loads(Path(a.correcciones).expanduser().read_text(encoding="utf8"))
    out = dirp / "narracion.json"

    if a.solo_correcciones:
        if not out.exists():
            sys.exit("❌ No hay narracion.json todavía: corre primero sin --solo-correcciones.")
        n = json.loads(out.read_text(encoding="utf8"))
        crudas = n.get("crudas", n["palabras"])
        n["palabras"] = corregir([dict(w) for w in crudas], corr)
        out.write_text(json.dumps(n, ensure_ascii=False, indent=1), encoding="utf8")
        imprimir(n["palabras"])
        return

    if not a.audio:
        sys.exit("❌ Falta el archivo de la narración.")
    audio = Path(a.audio).expanduser().resolve()
    x = audio_16k(audio)
    dur = round(len(x) / 16000, 3)
    words = transcribir(x, a.modelo)
    if not words:
        sys.exit("❌ No se entendió ninguna palabra en la narración.")
    regs = regiones_voz(x, a.umbral)
    ajustar(words, regs)
    print(f"→ Ajuste al audio: {len(regs)} tramos de voz")
    archivo = f"narracion{audio.suffix.lower()}"
    (dirp / "public").mkdir(exist_ok=True)
    shutil.copyfile(audio, dirp / "public" / archivo)
    crudas = [dict(w) for w in words]
    words = corregir(words, corr)
    voz = [[round(s, 2), round(e, 2)] for s, e in regs]
    out.write_text(json.dumps({"archivo": archivo, "duracion": dur, "palabras": words, "crudas": crudas, "voz": voz}, ensure_ascii=False, indent=1), encoding="utf8")
    print(f"\n✅ public/{archivo} y narracion.json ({len(words)} palabras, {dur:.1f} s)\n\nTranscripción con tiempos:")
    imprimir(words)


if __name__ == "__main__":
    main()
