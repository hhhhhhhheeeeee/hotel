from flask import Blueprint, request, jsonify, render_template, current_app
from flask_jwt_extended import (
    create_access_token,
    jwt_required,
    get_jwt_identity
)
from models import db, User

auth_bp = Blueprint('auth', __name__)


# 注册路由
@auth_bp.route('/register', methods=['GET', 'POST'])
def register():
    return jsonify({'error': '系统不开放注册，请联系管理员'}), 403


# 登录路由
@auth_bp.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'GET':
        return render_template('login-register.html', form_type='login')

    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': '请输入账号密码'}), 400

        user = User.query.filter_by(username=data.get('username')).first()

        # ✅ 使用加密验证（你原本是对的）
        if not user or not user.verify_password(data.get('password')):
            return jsonify({'error': '账号密码错误'}), 401

        # ✅ JWT identity 改为 dict（核心！！！）
        identity = {
            'id': user.id,
            'username': user.username,
            'role': user.role
        }

        access_token = create_access_token(
            identity=identity,
            expires_delta=current_app.config['JWT_ACCESS_TOKEN_EXPIRES']
        )

        return jsonify({
            'message': '登录成功',
            'access_token': access_token,
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'full_name': user.full_name,
                'role': user.role   # ✅ 返回角色
            }
        }), 200

    except Exception as e:
        return jsonify({'error': f'登录失败: {str(e)}'}), 500