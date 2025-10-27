# Elasticsearch - Ejemplo Completo con Docker

Este proyecto demuestra cómo usar Elasticsearch con una aplicación práctica de búsqueda de productos.

## 🏗️ Arquitectura

- **Elasticsearch**: Motor de búsqueda (puerto 9200)
- **Kibana**: Interfaz gráfica para visualizar y explorar datos (puerto 5601)
- **Node.js App**: API REST para interactuar con Elasticsearch (puerto 3000)

## 📋 Requisitos

- Docker
- Docker Compose
- Node.js 18+ (opcional, solo si quieres correr sin Docker)

## 🚀 Inicio Rápido

### 1. Levantar los servicios

```bash
docker-compose up -d
```

### 2. Verificar que los servicios estén corriendo

```bash
# Verificar Elasticsearch
curl http://localhost:9200

# Verificar Kibana
# Abrir en navegador: http://localhost:5601

# Verificar API
curl http://localhost:3000/health
```

### 3. Cargar datos de ejemplo

```bash
curl -X POST http://localhost:3000/api/seed
```

### 4. Probar búsquedas

```bash
# Buscar productos
curl "http://localhost:3000/api/search?q=laptop"

# Buscar por categoría
curl "http://localhost:3000/api/search?q=gaming&category=electronics"

# Buscar con rango de precio
curl "http://localhost:3000/api/search?q=phone&minPrice=100&maxPrice=500"
```

## 📖 Endpoints de la API

### GET /health
Verifica el estado del servicio

### POST /api/seed
Carga datos de ejemplo en Elasticsearch

### GET /api/search
Busca productos en Elasticsearch

**Query Parameters:**
- `q`: Término de búsqueda (requerido)
- `category`: Filtrar por categoría
- `minPrice`: Precio mínimo
- `maxPrice`: Precio máximo
- `page`: Número de página (default: 1)
- `size`: Resultados por página (default: 10)

### POST /api/products
Añade un nuevo producto

**Body:**
```json
{
  "name": "Producto",
  "description": "Descripción del producto",
  "price": 99.99,
  "category": "electronics",
  "brand": "Marca",
  "tags": ["tag1", "tag2"]
}
```

### GET /api/products/:id
Obtiene un producto por ID

### DELETE /api/products/:id
Elimina un producto

### GET /api/aggregations
Obtiene agregaciones (estadísticas) de los productos

## 🔍 Usando Kibana

1. Abre http://localhost:5601 en tu navegador
2. Ve a "Dev Tools" (ícono de llave inglesa)
3. Prueba queries directas a Elasticsearch:

```json
GET /products/_search
{
  "query": {
    "match": {
      "name": "laptop"
    }
  }
}
```

## 📊 Consultas de Ejemplo en Elasticsearch

### Búsqueda básica
```json
GET /products/_search
{
  "query": {
    "match": {
      "name": "smartphone"
    }
  }
}
```

### Búsqueda multi-campo
```json
GET /products/_search
{
  "query": {
    "multi_match": {
      "query": "gaming laptop",
      "fields": ["name^2", "description", "tags"]
    }
  }
}
```

### Búsqueda con filtros
```json
GET /products/_search
{
  "query": {
    "bool": {
      "must": [
        { "match": { "name": "laptop" } }
      ],
      "filter": [
        { "range": { "price": { "gte": 500, "lte": 1500 } } },
        { "term": { "category.keyword": "electronics" } }
      ]
    }
  }
}
```

### Agregaciones (estadísticas)
```json
GET /products/_search
{
  "size": 0,
  "aggs": {
    "categories": {
      "terms": { "field": "category.keyword" }
    },
    "price_stats": {
      "stats": { "field": "price" }
    }
  }
}
```

## 🛠️ Comandos Útiles

### Ver índices
```bash
curl http://localhost:9200/_cat/indices?v
```

### Ver mapping del índice
```bash
curl http://localhost:9200/products/_mapping?pretty
```

### Ver todos los documentos
```bash
curl http://localhost:9200/products/_search?pretty
```

### Eliminar índice
```bash
curl -X DELETE http://localhost:9200/products
```

### Ver estado del cluster
```bash
curl http://localhost:9200/_cluster/health?pretty
```

## 🧹 Limpieza

Para detener y eliminar todos los contenedores:

```bash
docker-compose down -v
```

## 📚 Recursos Adicionales

- [Documentación Oficial Elasticsearch](https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html)
- [Kibana Guide](https://www.elastic.co/guide/en/kibana/current/index.html)
- [Elasticsearch Node.js Client](https://www.elastic.co/guide/en/elasticsearch/client/javascript-api/current/index.html)

## 💡 Conceptos Clave

### Índice (Index)
Similar a una base de datos en SQL, contiene documentos del mismo tipo.

### Documento (Document)
Unidad básica de información en formato JSON, similar a una fila en SQL.

### Mapping
Define el esquema y tipos de datos de los campos (similar a un schema de tabla).

### Shards
Divisiones del índice para distribuir datos y paralelizar operaciones.

### Replicas
Copias de los shards para alta disponibilidad y mejor rendimiento de lectura.

### Query DSL
Lenguaje de consultas basado en JSON para búsquedas complejas.
