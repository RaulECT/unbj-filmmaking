# Tipografía cinética: escena `titular`

Texto a pantalla completa con un preset de animación. Sirve para ganchos, golpes entre escenas, cifras y URLs. Es elástica: si hay narración, `en` ancla la entrada a una frase.

```json
{ "tipo": "titular", "texto": "¿Lo dejaste *a medias*?", "anim": "cortada", "fondo": "acento" }
{ "tipo": "titular", "texto": "Estudia ~cuando puedas~", "por": "donde sea", "anim": "tachar" }
{ "tipo": "titular", "texto": "38%", "anim": "contador", "eyebrow": "Tu avance", "sub": "de *Comunicación*" }
```

| Campo | Qué hace |
|---|---|
| `texto` | La frase (máx. 48 caracteres; 12 en `contador`). `*palabra*` = cursiva de acento; `~palabras~` = lo que se tacha. |
| `anim` | Preset (tabla de abajo). Por defecto `letras`. |
| `eyebrow` | Antetítulo pequeño en mayúsculas. |
| `sub` | Línea de apoyo debajo. |
| `fondo` | `claro` (por defecto), `oscuro` o `acento`. |
| `en` | Cuándo entra: segundos, `"40%"` o frase de la narración. |
| `por` / `enTachar` | Solo `tachar`: la palabra que reemplaza y cuándo se tacha. |
| `tam` | Tamaño en px (si no, se calcula por la longitud). |

## Presets

| `anim` | Efecto | Cuándo |
|---|---|---|
| `letras` | Letras que suben desde una máscara, en cascada | títulos, ganchos |
| `desenfoque` | Letras que llegan desenfocadas | tono reflexivo, fondos oscuros |
| `palabras` | Palabra por palabra con rebote | frases con ritmo, listas cortas |
| `maquina` | Máquina de escribir con cursor | URLs, búsquedas, comandos |
| `cortada` | La frase se parte en dos por la mitad | «a medias», «se rompe», giros |
| `tachar` | Tacha y escribe la corrección debajo | mitos, «antes / ahora» |
| `contador` | La cifra rueda como odómetro | porcentajes, cantidades |
| `eco` | Letras con estela que se recoge | cierres, frases que resuenan |

## Reglas

- Legibilidad: el texto queda quieto al menos 0,4 s antes de salir (`validar` avisa si la escena es corta).
- Varía el preset entre titulares seguidos; 1–3 titulares por video corto bastan.
- El sonido va solo: whoosh al entrar, boom en `cortada`, pop en `tachar`, click en `maquina`.
- Para escenas propias, `TextoCinetico` y `Odometro` están en `motor/texto.tsx`. Se calculan con el reloj del motor (sin GSAP) para que funcionen dentro de los pases.
