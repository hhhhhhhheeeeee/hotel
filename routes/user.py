from flask import Blueprint, request, jsonify
from models import db, User
from sqlalchemy.exc import IntegrityError

api_bp = Blueprint('user', __name__)

# 格式化用户数据（和房间格式一样）
def format_user(user):
    return {
        "id": user.id,
        "username": user.username,
        "full_name": user.full_name,
        "email": user.email,
        "role": user.role,  # 这里改成 role ✅
        "created_at": user.created_at.strftime("%Y-%m-%d %H:%M:%S") if user.created_at else None,
        "updated_at": user.updated_at.strftime("%Y-%m-%d %H:%M:%S") if user.updated_at else None
    }

# 获取用户列表（分页+搜索）
@api_bp.route('/users', methods=['GET'])
def get_users():
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    username = request.args.get('username', '')
    full_name = request.args.get('full_name', '')
    role = request.args.get('role', '')

    query = User.query

    if username:
        query = query.filter(User.username.like(f'%{username}%'))
    if full_name:
        query = query.filter(User.full_name.like(f'%{full_name}%'))
    if role:
        query = query.filter(User.role == int(role))  # 这里改成 role ✅

    paginated = query.paginate(page=page, per_page=per_page, error_out=False)
    data = [format_user(u) for u in paginated.items]

    return jsonify({
        "total": paginated.total,
        "page": page,
        "per_page": per_page,
        "items": data
    })

# 获取单个用户
@api_bp.route('/users/<int:id>', methods=['GET'])
def get_user(id):
    user = User.query.get_or_404(id)
    return jsonify(format_user(user))

# 新增用户
@api_bp.route('/users', methods=['POST'])
def create_user():
    data = request.get_json()

    if not all(k in data for k in ['username', 'full_name', 'password']):
        return jsonify({"error": "缺少必填字段"}), 400

    if User.query.filter_by(username=data['username']).first():
        return jsonify({"error": "用户名已存在"}), 400

    try:
        user = User()
        user.username = data['username']
        user.full_name = data['full_name']
        user.email = data.get('email', '')
        user.role = data.get('role', 0)  # 这里改成 role ✅
        user.set_password(data['password'])

        db.session.add(user)
        db.session.commit()

        return jsonify({"msg": "创建成功", "user": format_user(user)}), 201

    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "创建失败"}), 500

# 修改用户
@api_bp.route('/users/<int:id>', methods=['PUT'])
def update_user(id):
    user = User.query.get_or_404(id)
    data = request.get_json()

    if 'username' in data and data['username'] != user.username:
        if User.query.filter_by(username=data['username']).first():
            return jsonify({"error": "用户名已存在"}), 400

    user.username = data.get('username', user.username)
    user.full_name = data.get('full_name', user.full_name)
    user.email = data.get('email', user.email)
    user.role = data.get('role', user.role)  # 这里改成 role ✅

    db.session.commit()
    return jsonify({"msg": "修改成功", "user": format_user(user)})

# 删除用户
@api_bp.route('/users/<int:id>', methods=['DELETE'])
def delete_user(id):
    user = User.query.get_or_404(id)
    try:
        db.session.delete(user)
        db.session.commit()
        return jsonify({"msg": "删除成功"})
    except:
        db.session.rollback()
        return jsonify({"error": "删除失败"}), 500
