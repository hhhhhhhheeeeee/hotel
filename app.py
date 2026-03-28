from flask import Flask, jsonify, render_template
from extension import db
from flask_jwt_extended import JWTManager
from config import Config

# 全局初始化
app = Flask(__name__)
app.config.from_object(Config)

# 初始化扩展
db.init_app(app)
jwt = JWTManager(app)

# 导入蓝图
from routes.auth import auth_bp
from routes.room import api_bp as room_bp
from routes.guest import api_bp as guest_bp
from routes.service import api_bp as service_bp
from routes.reservation import api_bp as reservation_bp
from routes.user import api_bp as user_bp

app.register_blueprint(auth_bp)
app.register_blueprint(room_bp)
app.register_blueprint(guest_bp)
app.register_blueprint(service_bp)
app.register_blueprint(reservation_bp)
app.register_blueprint(user_bp)

# 根路由
@app.route('/')
def index():
    return render_template('index.html')

# 错误处理
@app.errorhandler(404)
def not_found(error):
    return jsonify({"error": "未找到资源"}), 404

@app.errorhandler(500)
def internal_error(error):
    db.session.rollback()
    return jsonify({"error": "服务器内部错误"}), 500

# ==============================
# 自动创建管理员（完全修复版）
# ==============================
def create_admin():
    try:
        # ✅ 这里改成正确导入！
        from models import User
        
        admin = User.query.filter_by(username="admin").first()
        if not admin:
            user = User()
            user.username = "admin"
            user.full_name = "系统管理员"
            user.email = "admin@hotel.com"
            user.role = 1
            user.set_password("123456")

            db.session.add(user)
            db.session.commit()
            print("✅ 管理员创建成功：admin / 123456")
    except Exception as e:
        print("❌ 创建管理员出错：", e)

# 启动
if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        create_admin()  # 自动创建管理员
    app.run(debug=True)
