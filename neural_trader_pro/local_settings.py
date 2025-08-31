"""
Local development settings for neural_trader_pro project.
This file is used for development overrides.
"""

from .settings import *

# Development-specific settings
DEBUG = True
ALLOWED_HOSTS = ['localhost', '127.0.0.1', '0.0.0.0']

# Development database (if you want to use SQLite locally)
# Uncomment below to use SQLite instead of PostgreSQL for local dev
# DATABASES = {
#     'default': {
#         'ENGINE': 'django.db.backends.sqlite3',
#         'NAME': BASE_DIR / 'db.sqlite3',
#     }
# }

# CORS settings for local development
CORS_ALLOW_ALL_ORIGINS = True
CORS_ALLOW_CREDENTIALS = True
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
]

# Disable HTTPS redirects in development
SECURE_SSL_REDIRECT = False
SESSION_COOKIE_SECURE = False
CSRF_COOKIE_SECURE = False

# Development-specific logging
# LOGGING['handlers']['console']['level'] = 'DEBUG'
# LOGGING['loggers']['forex_alerts']['level'] = 'DEBUG'
# LOGGING['loggers']['django']['level'] = 'DEBUG'

# Add debug toolbar for development (optional)
# Uncomment if you have django-debug-toolbar installed
# INSTALLED_APPS += ['debug_toolbar']
# MIDDLEWARE += ['debug_toolbar.middleware.DebugToolbarMiddleware']
# INTERNAL_IPS = ['127.0.0.1']

# Email backend for development (prints to console)
EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'

# Forex scheduler settings for development
ENABLE_FOREX_SCHEDULER = False  # Set to False if you don't want scheduler in dev
EMAIL_CHECK_INTERVAL = 1  # Check every 5 minutes in development

# Development-specific forex settings
FOREX_DATA_RETENTION_DAYS = 7  # Keep less data in development
EMAIL_FETCH_LIMIT = 5  # Fetch fewer emails in development

print("🔧 LOCAL SETTINGS LOADED - Development mode enabled")
