from flask import Blueprint

fundraisers_bp = Blueprint('Fundraiser',__name__, url_prefix='/')
from . import fundraiser