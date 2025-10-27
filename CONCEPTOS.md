# Conceptos Fundamentales de Elasticsearch

## 🏗️ Arquitectura Básica

### 1. Cluster
- Un **cluster** es una colección de uno o más nodos (servidores)
- Tiene un nombre único (por defecto: "elasticsearch")
- Proporciona capacidades de búsqueda e indexación a través de todos los nodos

### 2. Node (Nodo)
- Un **nodo** es un servidor individual que forma parte del cluster
- Almacena datos y participa en las capacidades de indexación y búsqueda
- Tipos de nodos:
  - **Master Node**: Controla el cluster
  - **Data Node**: Almacena datos y ejecuta operaciones
  - **Ingest Node**: Preprocesa documentos antes de indexarlos
  - **Coordinating Node**: Enruta requests y agrega resultados

### 3. Index (Índice)
- Colección de documentos con características similares
- Similar a una "base de datos" en términos relacionales
- Se identifica por un nombre (debe ser minúsculas)
- Ejemplo: `products`, `users`, `logs-2024`

### 4. Document (Documento)
- Unidad básica de información que puede ser indexada
- Expresado en formato JSON
- Similar a una "fila" en una tabla SQL
- Cada documento tiene:
  - Un **ID único**
  - Un **tipo** (deprecado en versiones recientes)
  - **Campos** con valores

Ejemplo:
```json
{
  "_id": "123",
  "_index": "products",
  "_source": {
    "name": "iPhone 15",
    "price": 999,
    "category": "electronics"
  }
}
```

### 5. Shard
- Un índice puede dividirse en múltiples **shards**
- Permite distribuir horizontalmente el contenido
- Cada shard es un índice Lucene completamente funcional
- Razones para usar shards:
  - Distribuir datos en múltiples nodos
  - Paralelizar operaciones (mejor rendimiento)
  
**Primary Shard**: Shard principal que recibe operaciones de escritura
**Replica Shard**: Copia del primary shard para redundancia

### 6. Replica
- Copia de un shard para proporcionar:
  - **Alta disponibilidad**: Si un nodo falla
  - **Rendimiento**: Más copias = más capacidad de lectura

## 📊 Tipos de Datos

### Tipos de Texto
- **text**: Texto analizado para búsqueda full-text
- **keyword**: String exacto, no analizado (para filtros, agregaciones)

### Tipos Numéricos
- **integer**, **long**: Números enteros
- **float**, **double**: Números decimales
- **byte**, **short**: Números pequeños

### Otros Tipos
- **boolean**: true/false
- **date**: Fechas y timestamps
- **object**: Objetos JSON anidados
- **nested**: Array de objetos (con relaciones)
- **geo_point**: Coordenadas geográficas
- **ip**: Direcciones IP

## 🔍 Conceptos de Búsqueda

### 1. Full-Text Search
Búsqueda en campos de texto analizados:
- Se tokeniza el texto
- Se aplican filtros (lowercase, stemming, etc.)
- Se busca por términos individuales o frases

### 2. Term-Level Queries
Búsquedas exactas en campos no analizados:
- `term`: Valor exacto
- `terms`: Múltiples valores exactos
- `range`: Rangos numéricos o de fechas
- `exists`: Verifica si un campo existe

### 3. Compound Queries
Combinan múltiples queries:
- **bool**: Combina con lógica booleana
  - `must`: AND (afecta score)
  - `filter`: AND (no afecta score)
  - `should`: OR
  - `must_not`: NOT

### 4. Relevance Score
- Cada documento obtiene un **_score**
- Indica qué tan bien coincide con la query
- Basado en algoritmo BM25 (por defecto)
- Factores:
  - TF (Term Frequency): Frecuencia del término
  - IDF (Inverse Document Frequency): Rareza del término
  - Field Length: Longitud del campo

## 🎯 Mapping

El **mapping** define cómo se indexan y almacenan los documentos:

```json
{
  "mappings": {
    "properties": {
      "title": {
        "type": "text",
        "analyzer": "spanish"
      },
      "price": {
        "type": "float"
      },
      "tags": {
        "type": "keyword"
      }
    }
  }
}
```

### Dynamic Mapping
Elasticsearch puede detectar automáticamente tipos de datos:
- String → text + keyword
- Número entero → long
- Número decimal → float
- Boolean → boolean
- Fecha → date

## 📈 Agregaciones (Aggregations)

Análisis y estadísticas sobre los datos:

### 1. Metric Aggregations
Calculan métricas numéricas:
- `avg`, `sum`, `min`, `max`: Operaciones básicas
- `stats`: Todas las anteriores
- `cardinality`: Valores únicos

### 2. Bucket Aggregations
Agrupan documentos en buckets:
- `terms`: Agrupa por valores únicos
- `range`: Agrupa por rangos numéricos
- `date_histogram`: Agrupa por intervalos de tiempo
- `filters`: Múltiples filtros

### 3. Pipeline Aggregations
Procesan resultados de otras agregaciones:
- `bucket_sort`: Ordena buckets
- `cumulative_sum`: Suma acumulativa
- `derivative`: Derivada de valores

## 🔧 Operaciones Principales

### Indexar (Create/Update)
```bash
PUT /products/_doc/1
{
  "name": "Laptop",
  "price": 999
}
```

### Buscar
```bash
GET /products/_search
{
  "query": {
    "match": { "name": "laptop" }
  }
}
```

### Actualizar
```bash
POST /products/_update/1
{
  "doc": {
    "price": 899
  }
}
```

### Eliminar
```bash
DELETE /products/_doc/1
```

## ⚡ Rendimiento y Optimización

### 1. Refresh Interval
- Por defecto: 1 segundo
- Hace visible los cambios nuevos
- Ajustar para escrituras masivas

### 2. Bulk Operations
- Indexar múltiples documentos en una sola request
- Mucho más eficiente que operaciones individuales

### 3. Filtros vs Queries
- **Filters**: No calculan score, se cachean, más rápidos
- **Queries**: Calculan relevancia, más lentos

### 4. Routing
- Controla en qué shard se almacena un documento
- Mejora rendimiento para búsquedas específicas

## 🛡️ Mejores Prácticas

1. **Usa filters para condiciones exactas** (no afectan score)
2. **Limita el número de shards** (1 shard por cada 10-50GB)
3. **Usa bulk API para inserciones masivas**
4. **Define mapping explícitamente** en producción
5. **Monitorea el estado del cluster** regularmente
6. **Usa aliases** para facilitar re-indexación sin downtime
7. **Configura replicas** para alta disponibilidad
8. **Evita scripts complejos** en queries (afectan rendimiento)

## 📚 Query DSL Básico

```json
{
  "query": {
    "bool": {
      "must": [
        { "match": { "description": "gaming laptop" } }
      ],
      "filter": [
        { "range": { "price": { "gte": 500, "lte": 2000 } } },
        { "term": { "in_stock": true } }
      ],
      "should": [
        { "term": { "brand.keyword": "Dell" } }
      ],
      "minimum_should_match": 1
    }
  },
  "sort": [
    { "_score": "desc" },
    { "price": "asc" }
  ],
  "from": 0,
  "size": 10
}
```

Este query:
- Busca "gaming laptop" en descripción (DEBE coincidir)
- Filtra por rango de precio (DEBE coincidir)
- Filtra por stock disponible (DEBE coincidir)
- Prefiere productos Dell (OPCIONAL, mejora score)
- Ordena por relevancia y luego por precio
- Devuelve 10 resultados
