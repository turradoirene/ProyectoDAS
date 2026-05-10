"""
WSGI config for restApi project.

It exposes the WSGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/6.0/howto/deployment/wsgi/
"""

import os

from django.core.wsgi import get_wsgi_application

# Define la configuracion por defecto antes de exponer la aplicacion WSGI.
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'restApi.settings')

application = get_wsgi_application()
