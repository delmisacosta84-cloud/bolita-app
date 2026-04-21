from playwright.sync_api import sync_playwright
from datetime import datetime
from zoneinfo import ZoneInfo
import subprocess
import sys
import time

URL = "https://floridalottery.com/games/winning-numbers"

ZONA_MIAMI = ZoneInfo("America/New_York")

HORA_CAMBIO_DIA = (13, 30)
HORA_CAMBIO_NOCHE = (21, 40)

ARCHIVO_RESULTADOS = "resultados.txt"

# 🔴 PRODUCCIÓN (sin pruebas)
MODO_PRUEBA = False


def ahora_miami():
    return datetime.now(ZONA_MIAMI)


def fecha_iso_miami():
    return ahora_miami().strftime("%Y-%m-%d")


def guardar_resultado(texto):
    ahora = ahora_miami().strftime("%d/%m %H:%M")
    linea = f"{ahora} | {texto}\n"

    with open(ARCHIVO_RESULTADOS, "a", encoding="utf-8") as f:
        f.write(linea)


def generar_imagen_automatica(turno, resultado):
    fecha = fecha_iso_miami()
    turno_capitalizado = "Día" if turno == "dia" else "Noche"

    comando = [
        sys.executable,
        "generar_imagen.py",
        "Florida",
        turno_capitalizado,
        resultado,
        fecha,
    ]

    resultado_proceso = subprocess.run(
        comando,
        capture_output=True,
        text=True,
        encoding="utf-8"
    )

    if resultado_proceso.returncode == 0:
        print("Imagen generada automáticamente.")
        if resultado_proceso.stdout.strip():
            print(resultado_proceso.stdout.strip())
    else:
        print("Error generando imagen automática.")
        if resultado_proceso.stdout.strip():
            print(resultado_proceso.stdout.strip())
        if resultado_proceso.stderr.strip():
            print(resultado_proceso.stderr.strip())


def obtener_numeros_blancos(page, clase_juego):
    items = page.locator(f".{clase_juego} .game-numbers__number span")
    textos = []

    for i in range(items.count()):
        textos.append(items.nth(i).inner_text().strip())

    return textos


def obtener_resultados(page):
    pick3 = obtener_numeros_blancos(page, "game-numbers--pick3")
    pick4 = obtener_numeros_blancos(page, "game-numbers--pick4")

    if len(pick3) < 6 or len(pick4) < 8:
        return None

    pick3_dia = "".join(pick3[0:3])
    pick3_noche = "".join(pick3[3:6])

    pick4_dia = "".join(pick4[0:4])
    pick4_noche = "".join(pick4[4:8])

    return {
        "dia": (pick3_dia, pick4_dia),
        "noche": (pick3_noche, pick4_noche),
    }


def formato_final(pick3, pick4):
    return f"{pick3}-{pick4[:2]}-{pick4[2:]}"


def turno_actual():
    if MODO_PRUEBA:
        return "noche"

    ahora = ahora_miami()
    hora = (ahora.hour, ahora.minute)

    if hora >= HORA_CAMBIO_NOCHE:
        return "noche"
    elif hora >= HORA_CAMBIO_DIA:
        return "dia"
    else:
        return None


def cargar_pagina_con_reintentos(page, reintentos=3, espera_ms=5000):
    for intento in range(1, reintentos + 1):
        try:
            page.goto(URL, wait_until="domcontentloaded", timeout=60000)
            page.wait_for_timeout(espera_ms)
            return True
        except Exception as e:
            print(f"Error cargando página (intento {intento}/{reintentos}): {e}")
            page.wait_for_timeout(3000)

    return False


def recargar_pagina_con_reintentos(page, reintentos=3, espera_ms=5000):
    for intento in range(1, reintentos + 1):
        try:
            page.reload(wait_until="domcontentloaded", timeout=60000)
            page.wait_for_timeout(espera_ms)
            return True
        except Exception as e:
            print(f"Error recargando página (intento {intento}/{reintentos}): {e}")
            page.wait_for_timeout(3000)

    return False


with sync_playwright() as p:
    browser = p.chromium.launch(headless=False)
    page = browser.new_page()

    if not cargar_pagina_con_reintentos(page):
        print("No se pudo cargar la página inicial.")
        browser.close()
        raise SystemExit

    ultimo = None
    fecha_control = ahora_miami().strftime("%Y-%m-%d")

    encontrado_dia = False
    encontrado_noche = False

    print("Monitor iniciado...")
    print("Hora Miami actual:", ahora_miami().strftime("%d/%m/%Y %I:%M:%S %p"))

    while True:
        try:
            hoy = ahora_miami().strftime("%Y-%m-%d")

            if hoy != fecha_control:
                fecha_control = hoy
                encontrado_dia = False
                encontrado_noche = False
                ultimo = None
                print("Nuevo día detectado. Reiniciando control de turnos...")

            turno = turno_actual()

            if turno is None:
                print("Fuera de horario de búsqueda...")
                time.sleep(20)
                continue

            if turno == "dia" and encontrado_dia:
                print("Resultado de día ya encontrado. Esperando turno de noche...")
                time.sleep(20)
                continue

            if turno == "noche" and encontrado_noche:
                print("Resultado de noche ya encontrado. Esperando próximo día...")
                time.sleep(20)
                continue

            if not recargar_pagina_con_reintentos(page):
                print("No se pudo recargar la página. Reintentando...")
                time.sleep(10)
                continue

            datos = obtener_resultados(page)

            if not datos:
                print(f"Esperando datos de {turno}...")
                time.sleep(20)
                continue

            pick3, pick4 = datos[turno]
            resultado = formato_final(pick3, pick4)

            if resultado != ultimo:
                mensaje = f"FLORIDA {turno.upper()}: {resultado}"
                print(f"NUEVO RESULTADO {mensaje}")

                guardar_resultado(mensaje)
                generar_imagen_automatica(turno, resultado)

                ultimo = resultado

                if turno == "dia":
                    encontrado_dia = True

                if turno == "noche":
                    encontrado_noche = True
            else:
                print(f"Esperando resultado de {turno}...")

            time.sleep(20)

        except Exception as e:
            print("Error general:", e)
            time.sleep(10)