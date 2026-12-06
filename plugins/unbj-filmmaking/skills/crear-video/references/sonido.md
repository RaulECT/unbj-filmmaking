# Sonido: paquete incluido y diseño sonoro automático

## Paquete incluido (`public/sfx`, CC0)
Sintetizado por el plugin (`scripts/sintetizar-sfx.mjs`), sin muestras de terceros: se puede usar y publicar sin crédito.
| Familia | Sonidos |
| --- | --- |
| Transición | `whoosh`, `whoosh-corto`, `whoosh-largo`, `riser`, `caida`, `glitch` |
| Golpe | `boom`, `impacto` |
| Interfaz | `click`, `tap`, `tecla`, `teclado`, `scroll`, `notificacion`, `pop`, `ding`, `exito` |
| Objeto | `papel`, `campana` |
| Ambiente (bucle) | `ambiente-aula`, `ambiente-oficina`, `ambiente-exterior` |

Cada escena ya trae sus sonidos (el guion los lista por escena). Para efectos más realistas (páginas, multitud, campanas reales) y música, usa Mixkit por proyecto con permiso (`audio.md`).

## Diseño sonoro automático (`video.json → "sonido"`)
```json
"sonido": { "auto": true, "ambiente": "oficina" }
```
- **Risers**: una subida que termina justo en cada golpe (`boom`/`impacto`) para anticiparlo.
- **Whooshes variados**: corto, normal o largo según la escena, para que los cortes no suenen iguales.
- **Ambiente**: `aula`, `oficina` o `exterior`, muy bajo, debajo de todo, y baja más cuando hay voz.
- Apagar partes: `"risers": false`, `"variar": false`; volumen del ambiente: `"nivelAmbiente": 0.5`.

Úsalo en videos nuevos salvo que la persona quiera algo mínimo. Sin `"sonido"`, el audio queda como en la v4.

## Por escena
- `"sonido": false` → escena muda (gags, silencios dramáticos).
- `"sonido": { "ambiente": "aula" }` → ambiente solo en esa escena (p. ej. un salón).

## Mezcla
Corre `medir.mjs` antes de entregar: objetivo −14 LUFS con música y sin saltos entre escenas. Si los ambientes molestan bajo la voz, baja `nivelAmbiente` o quítalos.
