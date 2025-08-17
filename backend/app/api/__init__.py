from flask import Blueprint

bp = Blueprint('api', __name__)

# 导入路由
from . import routes
