---
titulo: Qué cambia cuando un acceso caduca
resumen: Un laboratorio mínimo en Python para entender el acceso just-in-time, y los tres fallos que lo dejan en nada.
fecha: 2026-12-31
temas: [PAM, just-in-time, python]
borrador: true
---

Una cuenta de administrador permanente sirve al atacante todos los días del año. Si el permiso solo existe durante los minutos en que hace falta, robar la credencial fuera de ese rato no le sirve de nada. Esa es la idea del acceso *just-in-time*.

## El laboratorio

Este script simula una caja fuerte que presta un secreto durante un tiempo y lo cambia al terminar. No es para producción: solo enseña el mecanismo.

```python
import secrets, time

class Caja:
    def __init__(self):
        self._secreto = secrets.token_urlsafe(24)
        self._caduca = 0.0

    def pedir(self, motivo, segundos=42):
        if not motivo.strip():
            raise ValueError("Hace falta un motivo")
        self._caduca = time.monotonic() + segundos
        return self._secreto

    def validar(self, secreto):
        vigente = time.monotonic() < self._caduca
        if not vigente:
            self.cerrar()
        return vigente and secrets.compare_digest(secreto, self._secreto)

    def cerrar(self):
        self._caduca = 0.0
        self._secreto = secrets.token_urlsafe(24)
```

Hay dos detalles importantes. `time.monotonic()` evita que alguien alargue el acceso cambiando la hora del sistema, y `cerrar()` cambia el secreto en lugar de limitarse a marcarlo como caducado.

## Tres fallos que lo dejan en nada

1. **La sesión sobrevive al permiso.** Si se revoca el acceso pero no se corta la conexión abierta, el atacante sigue dentro.
2. **El secreto no cambia.** Quien lo haya copiado puede volver a usarlo en cuanto se abra otra ventana, o en otro sistema que lo comparta.
3. **Nadie mira los motivos.** Si todas las solicitudes se aprueban solas, el permiso permanente sigue ahí, con más pasos.

## Cómo comprobarlo

| Prueba | Resultado esperado |
| --- | --- |
| Usar el secreto dentro del plazo | Funciona |
| Usarlo cuando ha caducado | Falla |
| Usar el secreto antiguo tras pedir otro acceso | Falla |
| Dejar una sesión abierta al caducar | Se corta |

La última prueba es la que más se olvida, y este laboratorio tampoco la cubre: validar un secreto no cierra las sesiones que ya estaban abiertas.
