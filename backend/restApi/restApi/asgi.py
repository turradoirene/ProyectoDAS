"""
ASGI config for restApi project.

It exposes the ASGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/6.0/howto/deployment/asgi/
"""

import os

from django.core.asgi import get_asgi_application

# Define la configuracion por defecto antes de exponer la aplicacion ASGI.
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'restApi.settings')

application = get_asgi_application()
