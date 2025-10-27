#!/bin/bash

# Script de inicio rápido para el proyecto Elasticsearch

echo "🚀 Iniciando servicios de Elasticsearch..."
echo ""

# Verificar si Docker está corriendo
if ! docker info > /dev/null 2>&1; then
    echo "❌ Error: Docker no está corriendo"
    echo "Por favor, inicia Docker Desktop e intenta de nuevo"
    exit 1
fi

# Construir e iniciar servicios
echo "📦 Construyendo contenedores..."
docker compose build

echo ""
echo "🏃 Iniciando servicios..."
docker compose up -d

echo ""
echo "⏳ Esperando a que los servicios estén listos..."
sleep 10

# Verificar Elasticsearch
echo ""
echo "🔍 Verificando Elasticsearch..."
for i in {1..30}; do
    if curl -s http://localhost:9200 > /dev/null; then
        echo "✅ Elasticsearch está listo!"
        break
    fi
    echo "   Esperando... ($i/30)"
    sleep 2
done

# Verificar Kibana
echo ""
echo "📊 Verificando Kibana..."
for i in {1..30}; do
    if curl -s http://localhost:5601/api/status > /dev/null; then
        echo "✅ Kibana está listo!"
        break
    fi
    echo "   Esperando... ($i/30)"
    sleep 2
done

# Verificar API
echo ""
echo "🌐 Verificando API..."
for i in {1..20}; do
    if curl -s http://localhost:3000/health > /dev/null; then
        echo "✅ API está lista!"
        break
    fi
    echo "   Esperando... ($i/20)"
    sleep 2
done

echo ""
echo "📥 Cargando datos de ejemplo..."
sleep 2
curl -X POST http://localhost:3000/api/seed

echo ""
echo ""
echo "✨ ¡Todo listo! Los servicios están corriendo:"
echo ""
echo "   🔍 Elasticsearch: http://localhost:9200"
echo "   📊 Kibana:        http://localhost:5601"
echo "   🌐 API REST:      http://localhost:3000"
echo ""
echo "📚 Prueba algunos ejemplos:"
echo ""
echo "   # Buscar productos"
echo "   curl \"http://localhost:3000/api/search?q=laptop\""
echo ""
echo "   # Ver estadísticas"
echo "   curl http://localhost:3000/api/aggregations"
echo ""
echo "   # Ver todos los índices"
echo "   curl http://localhost:9200/_cat/indices?v"
echo ""
echo "🛑 Para detener los servicios:"
echo "   docker compose down"
echo ""
