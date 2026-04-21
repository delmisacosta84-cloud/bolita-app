from playwright.sync_api import sync_playwright
import os

RUTA_SESION = os.path.join(os.getcwd(), "whatsapp_session")


def diagnosticar_whatsapp():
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

        print("Esperando que WhatsApp termine de cargar mensajes...")
        page.wait_for_timeout(60000)

        print("TITULO:", page.title())
        print("URL:", page.url)
        print("TEXTO INICIAL:")
        print(page.locator("body").inner_text()[:2000])

        page.screenshot(path="whatsapp_debug.png", full_page=True)
        print("Screenshot guardado en whatsapp_debug.png")

        input("Presiona Enter para cerrar...")
        context.close()


if __name__ == "__main__":
    diagnosticar_whatsapp()