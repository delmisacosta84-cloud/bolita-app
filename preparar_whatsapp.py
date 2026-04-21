from playwright.sync_api import sync_playwright
import time
import os

NOMBRE_GRUPO = "Grupo Habana 💡🎤"
RUTA_SESION = os.path.join(os.getcwd(), "whatsapp_session")


def preparar_whatsapp():
    with sync_playwright() as p:
        context = p.chromium.launch_persistent_context(
            RUTA_SESION,
            headless=False
        )

        page = context.new_page()

        page.goto(
            "https://web.whatsapp.com",
            wait_until="domcontentloaded",
            timeout=60000
        )

        print("Esperando carga completa de WhatsApp...")
        page.wait_for_timeout(30000)

        print("Si la búsqueda no sale sola, abre el grupo manualmente.")
        print("Deja WhatsApp abierto en el grupo correcto.")
        print("NO cierres esta terminal.")
        print("NO cierres la ventana de WhatsApp.")

        try:
            while True:
                time.sleep(60)
        except KeyboardInterrupt:
            print("Cerrando preparación de WhatsApp...")
            context.close()


if __name__ == "__main__":
    preparar_whatsapp()