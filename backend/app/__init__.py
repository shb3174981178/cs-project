from flask import Flask, jsonify, render_template
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from config import Config

db = SQLAlchemy()

def create_app(config_class=Config):
    """创建Flask应用实例"""
    app = Flask(__name__, template_folder='../templates')
    app.config.from_object(config_class)
    
    # 初始化扩展
    db.init_app(app)
    CORS(app, origins='*', allow_headers=['Content-Type'], methods=['GET', 'POST', 'PUT', 'DELETE'])
    
    # 注册蓝图
    from app.api import bp as api_bp
    app.register_blueprint(api_bp, url_prefix='/api')
    
    # 根路径路由
    @app.route('/', methods=['GET'])
    def root():
        """根路径 - 系统信息"""
        return render_template('api_docs.html')
    
    # 创建数据库表
    with app.app_context():
        db.create_all()
    
    return app
