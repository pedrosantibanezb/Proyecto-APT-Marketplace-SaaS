"""La presentación final se descarga solo desde la administración."""

import pytest
from rest_framework.test import APIClient

from apps.tiendas import presentacion

pytestmark = pytest.mark.django_db

RUTA = "/api/plataforma/presentacion"


def como(usuario):
    from rest_framework_simplejwt.tokens import AccessToken

    cliente = APIClient()
    cliente.credentials(HTTP_AUTHORIZATION=f"Bearer {AccessToken.for_user(usuario)}")
    return cliente


def test_el_administrador_la_descarga(admin_plataforma, tmp_path, monkeypatch):
    archivo = tmp_path / "presentacion.pptx"
    archivo.write_bytes(b"PK\x03\x04contenido")
    monkeypatch.setattr(presentacion, "ARCHIVO", archivo)

    respuesta = como(admin_plataforma).get(RUTA)

    assert respuesta.status_code == 200
    assert respuesta["Content-Type"] == presentacion.TIPO_PPTX
    assert "attachment" in respuesta["Content-Disposition"]
    assert b"".join(respuesta.streaming_content) == b"PK\x03\x04contenido"


def test_el_archivo_del_repositorio_existe():
    assert presentacion.ARCHIVO.is_file()


def test_sin_archivo_responde_404(admin_plataforma, tmp_path, monkeypatch):
    monkeypatch.setattr(presentacion, "ARCHIVO", tmp_path / "no-esta.pptx")

    assert como(admin_plataforma).get(RUTA).status_code == 404


def test_un_dueno_no_la_descarga(dueno_a):
    assert como(dueno_a).get(RUTA).status_code == 403


def test_sin_sesion_no_se_descarga():
    assert APIClient().get(RUTA).status_code == 401
