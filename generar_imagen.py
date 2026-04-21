from playwright.sync_api import sync_playwright
import sys

URL_APP = "http://localhost:5173"


def generar_imagen(estado, turno, numero, fecha):
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=False)
        page = browser.new_page()

        page.goto(URL_APP, wait_until="domcontentloaded", timeout=60000)
        page.wait_for_timeout(3000)

        # Estado
        page.select_option("select", estado)

        # Turno
        selects = page.locator("select")
        selects.nth(1).select_option(turno)

        # Fecha
        page.fill("input[type='date']", fecha)

        # Número
        partes = numero.split("-")
        if len(partes) != 3:
            raise ValueError("El número debe venir en formato 070-74-13")

        page.fill("input[placeholder='123']", partes[0])
        page.fill("input[placeholder='45']", partes[1])
        page.fill("input[placeholder='67']", partes[2])

        page.wait_for_timeout(2000)

        with page.expect_download() as download_info:
            page.click("text=Descargar JPG")

        download = download_info.value
        download.save_as("resultado.jpg")

        print("Imagen guardada en resultado.jpg")

        page.wait_for_timeout(2000)
        browser.close()


if __name__ == "__main__":
    if len(sys.argv) != 5:
        print("Uso: python generar_imagen.py ESTADO TURNO NUMERO FECHA")
        print('Ejemplo: python generar_imagen.py Florida Noche 070-74-13 2026-04-14')
        raise SystemExit(1)

    estado = sys.argv[1]
    turno = sys.argv[2]
    numero = sys.argv[3]
    fecha = sys.argv[4]

    generar_imagen(estado, turno, numero, fecha)