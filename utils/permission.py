from functools import wraps
from flask_jwt_extended import verify_jwt_in_request, get_jwt
from flask import jsonify


def admin_required(fn):
    """管理员权限装饰器"""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        verify_jwt_in_request()

        claims = get_jwt()
        role = claims.get("role")

        if role != 1:
            return jsonify({"msg": "无权限访问"}), 403

        return fn(*args, **kwargs)
    return wrapper