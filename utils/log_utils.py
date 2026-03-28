from flask import request
from models import db, OperationLog
from datetime import datetime

def add_log(operator_id, operator_type, content, result="success"):
    log = OperationLog(
        operator_id=operator_id,
        operator_type=operator_type,
        operation=content,
        op_ip=request.remote_addr,
        op_result=result,
        op_time=datetime.now()
    )
    db.session.add(log)
    db.session.commit()
