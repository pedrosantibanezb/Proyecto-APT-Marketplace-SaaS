"""
La presentación final del proyecto, para bajarla desde la administración.

Viaja dentro del backend para no depender de un pendrive el día de la
presentación ante la comisión: se entra como administrador y se descarga.
Solo la ve el administrador de la plataforma.

Para cambiarla basta con reemplazar el archivo de `recursos/` y desplegar.
"""

from pathlib import Path

from django.http import FileResponse
from rest_framework import generics
from rest_framework.exceptions import NotFound

from apps.core.permissions import EsAdminPlataforma

ARCHIVO = Path(__file__).resolve().parent / "recursos" / "presentacion-final.pptx"
NOMBRE_DE_DESCARGA = "DealCommerce - Presentación Final Capstone.pptx"
TIPO_PPTX = "application/vnd.openxmlformats-officedocument.presentationml.presentation"


class PresentacionFinal(generics.GenericAPIView):
    """Entrega la presentación como archivo adjunto."""

    permission_classes = [EsAdminPlataforma]

    def get(self, request):
        if not ARCHIVO.is_file():
            raise NotFound("La presentación todavía no está cargada en el servidor.")
        return FileResponse(
            ARCHIVO.open("rb"),
            as_attachment=True,
            filename=NOMBRE_DE_DESCARGA,
            content_type=TIPO_PPTX,
        )
