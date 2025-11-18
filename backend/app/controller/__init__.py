from flask import Blueprint

fundraisers_bp = Blueprint('Fundraiser',__name__, url_prefix='/')
auth_bp = Blueprint('Authentication',__name__,url_prefix='/')
updates_bp = Blueprint('Updates',__name__,url_prefix='/')
admin_bp = Blueprint('Admin',__name__,url_prefix='/')
from . import fundraiser
from . import auth
from . import updates
from . import admin