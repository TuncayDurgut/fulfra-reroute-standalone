"""
Configuration module for Fulfra Backend
Environment variables, Supabase config
MongoDB DEPRECATED — all data now lives in Supabase
"""
import os
from pathlib import Path
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Supabase (PRIMARY DATABASE)
SUPABASE_URL = os.environ.get('SUPABASE_URL', '')
SUPABASE_SERVICE_KEY = os.environ.get('SUPABASE_SERVICE_KEY', '')
SUPABASE_JWT_SECRET = os.environ.get('SUPABASE_JWT_SECRET', '')

# MongoDB (DEPRECATED — kept as no-op stubs for backwards compat during migration)
# mongo_url = os.environ.get('MONGO_URL', '')
# If any old code still imports `client` or `db`, these stubs prevent crashes
client = None
db = None

# CORS
CORS_ORIGINS = os.environ.get('CORS_ORIGINS', '')

# Lexware
LEXWARE_API_KEY = os.environ.get('LEXWARE_API_KEY', '')

# JWT
JWT_SECRET = os.environ.get('JWT_SECRET', SUPABASE_JWT_SECRET)

# Email / SMTP
SMTP_HOST = os.environ.get('SMTP_HOST', '')
SMTP_PORT = int(os.environ.get('SMTP_PORT', '587'))
SMTP_USER = os.environ.get('SMTP_USER', '')
SMTP_PASS = os.environ.get('SMTP_PASS', '')
