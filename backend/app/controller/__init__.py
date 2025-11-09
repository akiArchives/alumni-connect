from flask import Blueprint

fundraisers_bp = Blueprint('Fundraiser',__name__, url_prefix='/')
auth_bp = Blueprint('Authentication',__name__,url_prefix='/')
from . import fundraiser
from . import auth