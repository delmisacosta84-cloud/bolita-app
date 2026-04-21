from playwright.sync_api import sync_playwright
import os

RUTA_SESION = os.path.join(os.getcwd(), "whatsapp_session")
ARCHIVO = "resultado.jpg"


def enviar_rapido():
    with sync_playwright() as p:
        context = p.chromium.launch_persistent_context(
            RUTA_SESION,
            headless=False
        )

        # Usar la pestaña ya abierta si existe
        if len(context.pages) > 0:
            page = context.pages[0]
        else:
            page = context.new_page()
            page.goto("https://web.whatsapp.com", wait_until="domcontentloaded", timeout=60000)
            page.wait_for_timeout(10000)

        print("WhatsApp preparado. Intentando adjuntar imagen...")

        page.set_input_files("input[type='file']", ARCHIVO)
        page.wait_for_timeout(3000)

        page.keyboard.press("Enter")
        page.wait_for_timeout(5000)

        print("Imagen enviada correctamente.")

        input("Presiona Enter para cerrar...")


if __name__ == "__main__":
    enviar_rapido()