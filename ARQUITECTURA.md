# Arquitectura del Proyecto

## 📐 Diagrama de Componentes

```
┌─────────────────────────────────────────────────────────────┐
│                      Docker Host                             │
│                                                               │
│  ┌──────────────┐      ┌──────────────┐     ┌─────────────┐ │
│  │              │      │              │     │             │ │
│  │   Kibana     │─────▶│ Elasticsearch│◀────│  Node.js    │ │
│  │              │      │              │     │     API     │ │
│  │ Port: 5601   │      │ Port: 9200   │     │ Port: 3000  │ │
│  │              │      │              │     │             │ │
│  │ - Web UI     │      │ - Search     │     │ - REST API  │ │
│  │ - Dev Tools  │      │ - Indexing   │     │ - Business  │ │
│  │ - Dashboards │      │ - Analytics  │     │   Logic     │ │
│  └──────────────┘      └──────┬───────┘     └──────▲──────┘ │
│                               │                     │        │
│                               ▼                     │        │
│                        ┌─────────────┐              │        │
│                        │  Volume:    │              │        │
│                        │ es-data     │              │        │
│                        │ (Persistencia)              │        │
│                        └─────────────┘              │        │
│                                                      │        │
└──────────────────────────────────────────────────────┼────────┘
                                                       │
                                                       │
                                                  ┌────▼────┐
                                                  │  User   │
                                                  │ Browser │
                                                  └─────────┘
```

## 🔄 Flujo de Datos

### 1. Indexación (Escritura)

```
┌──────┐      POST /api/products      ┌──────────┐
│      │─────────────────────────────▶│          │
│ User │                               │   API    │
│      │◀─────────────────────────────│          │
└──────┘      201 Created             └────┬─────┘
                                            │
                                            │ Index Document
                                            ▼
                                     ┌─────────────┐
                                     │             │
                                     │Elasticsearch│
                                     │             │
                                     │  - Analyze  │
                                     │  - Index    │
                                     │  - Store    │
                                     └─────────────┘
```

### 2. Búsqueda (Lectura)

```
┌──────┐    GET /api/search?q=laptop   ┌──────────┐
│      │─────────────────────────────▶ │          │
│ User │                                │   API    │
│      │                                │          │
└──────┘                                └────┬─────┘
   ▲                                         │
   │                                         │ Query DSL
   │ JSON Results                            ▼
   │                                  ┌─────────────┐
   │                                  │             │
   └──────────────────────────────── │Elasticsearch│
             200 OK                   │             │
                                      │  - Parse    │
                                      │  - Search   │
                                      │  - Score    │
                                      │  - Return   │
                                      └─────────────┘
```

### 3. Análisis con Kibana

```
┌──────┐      http://localhost:5601     ┌──────────┐
│      │─────────────────────────────▶  │          │
│ User │                                 │  Kibana  │
│      │◀─────────────────────────────  │          │
└──────┘      Web Interface             └────┬─────┘
                                              │
                                              │ Direct API
                                              ▼
                                       ┌─────────────┐
                                       │             │
                                       │Elasticsearch│
                                       │             │
                                       │  - Query    │
                                       │  - Aggregate│
                                       │  - Visualize│
                                       └─────────────┘
```

## 🗂️ Estructura de Directorios

```
elastic-search/
│
├── docker-compose.yml          # Orquestación de servicios
├── start.sh                    # Script de inicio rápido
├── .gitignore                  # Archivos ignorados por git
│
├── api/                        # Aplicación Node.js
│   ├── Dockerfile              # Imagen de la API
│   ├── .dockerignore           # Archivos ignorados en build
│   ├── package.json            # Dependencias Node.js
│   ├── index.js                # Código principal de la API
│   └── .env.example            # Variables de entorno ejemplo
│
└── docs/                       # Documentación
    ├── README.md               # Guía principal
    ├── GUIA_RAPIDA.md          # Inicio rápido
    ├── CONCEPTOS.md            # Teoría de Elasticsearch
    ├── EJEMPLOS_AVANZADOS.md   # Queries complejas
    └── CASOS_DE_USO.md         # Aplicaciones reales
```

## 🔌 Puertos y Conexiones

| Servicio | Puerto | URL | Uso |
|----------|--------|-----|-----|
| Elasticsearch | 9200 | http://localhost:9200 | API REST de Elasticsearch |
| Elasticsearch | 9300 | - | Comunicación entre nodos |
| Kibana | 5601 | http://localhost:5601 | Interfaz web de Kibana |
| API Node.js | 3000 | http://localhost:3000 | API REST personalizada |

## 🧠 Flujo de Procesamiento de Búsqueda

```
1. User Query: "gaming laptop"
        │
        ▼
2. API Receives Request
        │
        ├─ Parse parameters
        ├─ Build Elasticsearch query
        └─ Add filters (price, category, etc.)
        │
        ▼
3. Elasticsearch Processing
        │
        ├─ Tokenization: ["gaming", "laptop"]
        │
        ├─ Analysis: 
        │   ├─ Lowercase
        │   ├─ Remove stopwords
        │   └─ Stemming (gaming → game)
        │
        ├─ Search in Inverted Index:
        │   ├─ Find documents with "gaming"
        │   ├─ Find documents with "laptop"
        │   └─ Calculate relevance scores
        │
        ├─ Apply Filters:
        │   ├─ Price range
        │   ├─ Category
        │   └─ In stock
        │
        ├─ Sort Results:
        │   ├─ By relevance score
        │   └─ By rating
        │
        └─ Return top N results
        │
        ▼
4. API Response to User
        │
        └─ Format JSON with:
            ├─ Total hits
            ├─ Results array
            ├─ Highlights
            └─ Aggregations
```

## 💾 Almacenamiento de Datos

### Elasticsearch Index Structure

```
products (index)
│
├── _mapping                    # Schema definition
│   ├── name: text + keyword
│   ├── description: text
│   ├── price: float
│   ├── category: text + keyword
│   ├── brand: text + keyword
│   ├── tags: keyword[]
│   ├── in_stock: boolean
│   ├── rating: float
│   └── created_at: date
│
├── _settings                   # Index configuration
│   ├── number_of_shards: 1
│   ├── number_of_replicas: 0
│   └── analysis: ...
│
└── documents/                  # Actual data
    ├── doc_1: {"name": "MacBook Pro", ...}
    ├── doc_2: {"name": "Dell XPS", ...}
    └── doc_n: {...}
```

### Inverted Index Example

Para el campo `name`:

```
Term        │ Document IDs     │ Term Frequency
────────────┼──────────────────┼───────────────
"laptop"    │ [1, 2, 7]        │ [1, 1, 1]
"gaming"    │ [2]              │ [1]
"macbook"   │ [1]              │ [1]
"pro"       │ [1, 3]           │ [1, 1]
"iphone"    │ [3, 4]           │ [1, 1]
"samsung"   │ [4]              │ [1]
```

## 🔐 Seguridad (Para Producción)

```
┌─────────────────────────────────────────────┐
│           Load Balancer / Nginx             │
│              (HTTPS/SSL)                    │
└──────────────────┬──────────────────────────┘
                   │
         ┌─────────▼────────┐
         │   Firewall/      │
         │   Security       │
         │   Groups         │
         └─────────┬────────┘
                   │
    ┌──────────────┼──────────────┐
    │              │              │
    ▼              ▼              ▼
┌────────┐   ┌──────────┐   ┌──────────┐
│ Kibana │   │   API    │   │   ES     │
│        │   │          │   │          │
│ +Auth  │   │ +API Key │   │ +X-Pack  │
│ +RBAC  │   │ +JWT     │   │ +TLS     │
└────────┘   └──────────┘   └──────────┘
```

### Consideraciones de Producción

1. **Autenticación**
   - Habilitar X-Pack Security
   - Configurar usuarios y roles
   - Usar TLS/SSL

2. **Escalabilidad**
   - Múltiples nodos
   - Sharding apropiado
   - Réplicas para alta disponibilidad

3. **Monitoreo**
   - Elastic APM
   - Logs centralizados
   - Alertas configuradas

4. **Backup**
   - Snapshots regulares
   - Restauración probada
   - Almacenamiento externo

## 🚀 Escalamiento Horizontal

### Single Node (Desarrollo)
```
┌─────────────────┐
│   ES Node 1     │
│  - Primary      │
│  - No Replicas  │
└─────────────────┘
```

### Multi Node (Producción)
```
       ┌─────────────────┐
       │  Master Node    │
       │  (Coordinator)  │
       └────────┬────────┘
                │
     ┌──────────┼──────────┐
     │          │          │
     ▼          ▼          ▼
┌─────────┐ ┌─────────┐ ┌─────────┐
│ Data    │ │ Data    │ │ Data    │
│ Node 1  │ │ Node 2  │ │ Node 3  │
│         │ │         │ │         │
│Primary  │ │Primary  │ │Primary  │
│Shard 0  │ │Shard 1  │ │Shard 2  │
│         │ │         │ │         │
│Replica  │ │Replica  │ │Replica  │
│Shard 1  │ │Shard 2  │ │Shard 0  │
└─────────┘ └─────────┘ └─────────┘
```

## 📊 Performance Metrics

### Latencia típica:
- Búsqueda simple: **10-50ms**
- Búsqueda compleja: **50-200ms**
- Agregaciones: **100-500ms**
- Indexación: **1-10ms** por documento

### Throughput:
- Búsquedas: **1000-10000 qps** (queries per second)
- Indexación: **10000-100000 dps** (documents per second)

*Nota: Depende del hardware, configuración y complejidad de queries*
