"""
Audit middleware - API so'rovlarni avtomatik loglash
"""
import json
from .models import AuditLog


class AuditLogMiddleware:
    """Muhim API so'rovlarni avtomatik loglash"""
    
    # Loglanmaydigan yo'llar
    EXCLUDED_PATHS = [
        '/api/docs/',
        '/api/schema/',
        '/static/',
        '/media/',
        '/admin/jsi18n/',
    ]
    
    # Faqat bu metodlar loglanadi
    LOGGED_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE']
    
    def __init__(self, get_response):
        self.get_response = get_response
    
    def __call__(self, request):
        # Pre-process
        should_log = self._should_log(request)
        
        response = self.get_response(request)
        
        # Post-process
        if should_log and response.status_code < 400:
            self._log_request(request, response)
        
        return response
    
    def _should_log(self, request):
        """So'rov loglanishi kerakmi?"""
        # Faqat autentifikatsiya qilingan foydalanuvchilar
        if not hasattr(request, 'user') or not request.user.is_authenticated:
            return False
        
        # Faqat ma'lum metodlar
        if request.method not in self.LOGGED_METHODS:
            return False
        
        # Chiqarib tashlangan yo'llar
        for path in self.EXCLUDED_PATHS:
            if request.path.startswith(path):
                return False
        
        return True
    
    def _log_request(self, request, response):
        """So'rovni loglash"""
        action = self._get_action_from_method(request.method)
        model_name = self._get_model_from_path(request.path)
        
        AuditLog.log(
            user=request.user,
            action=action,
            model_name=model_name,
            description=f"{request.method} {request.path}",
            request=request
        )
    
    def _get_action_from_method(self, method):
        """HTTP metoddan action olish"""
        action_map = {
            'POST': 'create',
            'PUT': 'update',
            'PATCH': 'update',
            'DELETE': 'delete',
        }
        return action_map.get(method, 'other')
    
    def _get_model_from_path(self, path):
        """URL yo'lidan model nomini olish"""
        parts = path.strip('/').split('/')
        if len(parts) >= 2 and parts[0] == 'api':
            return parts[1].title()
        return ''
