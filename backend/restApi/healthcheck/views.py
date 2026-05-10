from drf_spectacular.utils import extend_schema
from rest_framework.response import Response
from rest_framework.views import APIView
from ai.llm_service import call_llm



# class HealthcheckView(APIView):
#     @extend_schema(
#         description="Healthcheck endpoint",
#         responses={200: "API is running"},
#     )
#     def get(self, request):
#         return Response("Greetings from API Chat AI (DAS 2026)")
    
class HealthcheckView(APIView):
    @extend_schema(
        description="Healthcheck endpoint",
        responses={200: "API is running"},
    )
    def get(self, request):
        # Ademas de verificar que Django responde, este healthcheck prueba
        # la integracion con el servicio LLM devolviendo una respuesta real.
        llm_response = call_llm([
            {"role": "user", "content": "Explícame qué es Docker en pocas líneas."},
        ])

        return Response(f"IA: {llm_response}")


# class HealthcheckView(APIView):
#     @extend_schema(
#         description="Healthcheck endpoint",
#         responses={200: "API is running"},
#     )
#     def get(self, request):
    
#         llm_response = call_ll([
#             {"role": "assistant", "content": "Hola como puedo ayudar"},
#             {"role": "user", "content": "Explícame qué es Docker en pocas líneas."},
#         ])
        
#         return Response(f'IA: {llm_response}')
