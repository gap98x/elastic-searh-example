# 🚀 Guía de Inicio Rápido

## Opción 1: Script Automático (Recomendado)

```bash
./start.sh
```

Este script:
- ✅ Verifica que Docker esté corriendo
- ✅ Construye los contenedores
- ✅ Inicia todos los servicios
- ✅ Espera a que estén listos
- ✅ Carga datos de ejemplo automáticamente

## Opción 2: Manual

### Paso 1: Iniciar servicios

```bash
docker-compose up -d
```

### Paso 2: Esperar a que estén listos

Verifica cada servicio:

```bash
# Elasticsearch (debería devolver info del cluster)
curl http://localhost:9200

# Kibana (espera 30-60 segundos)
curl http://localhost:5601/api/status

# API
curl http://localhost:3000/health
```

### Paso 3: Cargar datos de ejemplo

```bash
curl -X POST http://localhost:3000/api/seed
```

---

## 📝 Primeros Pasos

### 1️⃣ Prueba tu primera búsqueda

```bash
curl "http://localhost:3000/api/search?q=laptop"
```

**Respuesta esperada:**
```json
{
  "total": 3,
  "page": 1,
  "size": 10,
  "results": [
    {
      "id": "...",
      "score": 2.5,
      "name": "MacBook Pro 16\"",
      "price": 2499.99,
      ...
    }
  ]
}
```

### 2️⃣ Búsqueda con filtros

```bash
# Buscar por categoría
curl "http://localhost:3000/api/search?q=phone&category=electronics"

# Buscar por rango de precio
curl "http://localhost:3000/api/search?q=headphones&minPrice=100&maxPrice=500"

# Buscar productos gaming
curl "http://localhost:3000/api/search?q=gaming"
```

### 3️⃣ Ver estadísticas

```bash
curl http://localhost:3000/api/aggregations | json_pp
```

**Respuesta:**
```json
{
  "categories": [
    { "key": "electronics", "doc_count": 7 },
    { "key": "audio", "doc_count": 2 }
  ],
  "price_stats": {
    "min": 99.99,
    "max": 2499.99,
    "avg": 967.49
  }
}
```

### 4️⃣ Añadir un producto nuevo

```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mi Producto",
    "description": "Descripción del producto",
    "price": 299.99,
    "category": "electronics",
    "brand": "Mi Marca",
    "tags": ["nuevo", "oferta"],
    "in_stock": true,
    "rating": 4.5
  }'
```

---

## 🎨 Usando Kibana (Interfaz Gráfica)

### 1. Abre Kibana en tu navegador

```
http://localhost:5601
```

### 2. Ve a "Dev Tools"

Busca el ícono de **llave inglesa** (🔧) en el menú lateral izquierdo.

### 3. Prueba queries directas

En el panel de la izquierda, escribe:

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

Presiona el botón **▶️ Play** o `Ctrl+Enter`

### 4. Visualiza el mapping

```json
GET /products/_mapping
```

### 5. Ve todos los documentos

```json
GET /products/_search
{
  "query": { "match_all": {} },
  "size": 20
}
```

---

## 🔍 Queries de Ejemplo para Probar

### Búsqueda básica
```json
GET /products/_search
{
  "query": {
    "match": {
      "description": "wireless"
    }
  }
}
```

### Búsqueda con múltiples filtros
```json
GET /products/_search
{
  "query": {
    "bool": {
      "must": [
        { "match": { "name": "laptop" } }
      ],
      "filter": [
        { "range": { "price": { "lte": 2000 } } },
        { "term": { "in_stock": true } }
      ]
    }
  },
  "sort": [
    { "rating": "desc" },
    { "price": "asc" }
  ]
}
```

### Agregaciones (estadísticas)
```json
GET /products/_search
{
  "size": 0,
  "aggs": {
    "by_category": {
      "terms": { "field": "category.keyword" },
      "aggs": {
        "avg_price": { "avg": { "field": "price" } },
        "max_price": { "max": { "field": "price" } },
        "min_price": { "min": { "field": "price" } }
      }
    }
  }
}
```

### Búsqueda fuzzy (con errores de tipeo)
```json
GET /products/_search
{
  "query": {
    "match": {
      "name": {
        "query": "laptp",
        "fuzziness": "AUTO"
      }
    }
  }
}
```

---

## 📊 Comandos Útiles

### Ver todos los índices
```bash
curl http://localhost:9200/_cat/indices?v
```

### Ver configuración del cluster
```bash
curl http://localhost:9200/_cluster/health?pretty
```

### Ver estadísticas del índice
```bash
curl http://localhost:9200/products/_stats?pretty
```

### Contar documentos
```bash
curl http://localhost:9200/products/_count?pretty
```

### Buscar un documento por ID
```bash
curl http://localhost:9200/products/_doc/DOCUMENT_ID?pretty
```

### Eliminar todos los documentos (cuidado!)
```bash
curl -X POST http://localhost:9200/products/_delete_by_query?pretty \
  -H "Content-Type: application/json" \
  -d '{"query": {"match_all": {}}}'
```

---

## 🎯 Ejercicios Prácticos

### Ejercicio 1: Búsqueda de productos Apple
Busca todos los productos de la marca Apple que cuesten menos de $1500.

<details>
<summary>Ver solución</summary>

```bash
curl "http://localhost:3000/api/search?q=&brand=Apple&maxPrice=1500"
```

O en Kibana:
```json
GET /products/_search
{
  "query": {
    "bool": {
      "filter": [
        { "term": { "brand.keyword": "Apple" } },
        { "range": { "price": { "lte": 1500 } } }
      ]
    }
  }
}
```
</details>

### Ejercicio 2: Productos mejor valorados
Busca los 5 productos con mejor rating que estén en stock.

<details>
<summary>Ver solución</summary>

```json
GET /products/_search
{
  "query": {
    "term": { "in_stock": true }
  },
  "sort": [
    { "rating": "desc" }
  ],
  "size": 5
}
```
</details>

### Ejercicio 3: Precio promedio por categoría
Calcula el precio promedio de productos en cada categoría.

<details>
<summary>Ver solución</summary>

```json
GET /products/_search
{
  "size": 0,
  "aggs": {
    "categories": {
      "terms": { "field": "category.keyword" },
      "aggs": {
        "avg_price": {
          "avg": { "field": "price" }
        }
      }
    }
  }
}
```
</details>

---

## 🐛 Solución de Problemas

### Elasticsearch no inicia
```bash
# Ver logs
docker-compose logs elasticsearch

# Verificar memoria disponible
docker stats

# Ajustar memoria Java (en docker-compose.yml)
ES_JAVA_OPTS=-Xms512m -Xmx512m
```

### Kibana muestra error de conexión
```bash
# Espera más tiempo (puede tardar hasta 2 minutos)
# O reinicia Kibana
docker-compose restart kibana
```

### API no responde
```bash
# Ver logs de la API
docker-compose logs api

# Reiniciar API
docker-compose restart api
```

### Datos no aparecen después de seed
```bash
# Refrescar el índice manualmente
curl -X POST http://localhost:9200/products/_refresh

# Volver a cargar datos
curl -X POST http://localhost:3000/api/seed
```

---

## 🛑 Detener los Servicios

### Detener pero mantener datos
```bash
docker-compose stop
```

### Detener y eliminar contenedores (mantiene volúmenes)
```bash
docker-compose down
```

### Eliminar TODO (contenedores + datos)
```bash
docker-compose down -v
```

---

## 📚 Próximos Pasos

1. ✅ Lee `CONCEPTOS.md` para entender la teoría
2. ✅ Revisa `EJEMPLOS_AVANZADOS.md` para queries complejas
3. ✅ Explora `CASOS_DE_USO.md` para aplicaciones reales
4. ✅ Experimenta con tus propios datos
5. ✅ Lee la [documentación oficial](https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html)

---

## 💡 Tips

- Usa **Kibana Dev Tools** para experimentar con queries
- Revisa los **highlights** en los resultados de búsqueda
- Juega con **agregaciones** para análisis de datos
- Prueba **búsquedas fuzzy** para manejar errores de tipeo
- Usa **function_score** para personalizar relevancia

¡Disfruta explorando Elasticsearch! 🎉
