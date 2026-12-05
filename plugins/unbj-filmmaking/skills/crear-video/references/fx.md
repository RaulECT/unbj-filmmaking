# Efectos por escena: campo `fx`

Capas encima de la imagen mientras dura la escena. Van por encima de la cámara (`toma`): no se escalan con ella. Sirven en cualquier escena y entran y salen suaves en los cortes. Sin `fx` el video sale igual que antes.

```json
"fx": ["grano", "vineta"]
"fx": [{ "tipo": "confeti", "en": "tu diploma" }, { "tipo": "foco", "x": 0.5, "y": 0.4 }]
```

| `tipo` | Efecto | Campos |
|---|---|---|
| `grano` | Grano de película animado | `fuerza` |
| `vineta` | Oscurece los bordes | `fuerza` |
| `foco` | Foco de luz suave | `x`, `y` (0–1), `color`, `fuerza` |
| `confeti` | Explosión de confeti | `en`, `x`, `y`, `n` |
| `particulas` | Polvo de luz que sube | `n`, `color`, `fuerza` |
| `fuga` | Fuga de luz cálida (WebGL) | `en`, `fuerza` |

`en` acepta segundos locales, `"40%"` o una frase de la narración.

## Reglas

- Máximo 3 efectos por escena; el confeti, en una sola escena (el logro principal).
- `grano` + `vineta` dan textura de cine a un video entero; ponlos en las escenas oscuras o de texto.
- Nada de confeti ni partículas sobre una persona a cámara.
- Todos son deterministas (ruido con semilla, sin relojes). `fuga` usa WebGL: renderiza con `--gl=angle` (ver `solucion-problemas.md`).
- Lottie no está incluido todavía: necesita un módulo opcional y archivos con licencia, descargados con permiso.
