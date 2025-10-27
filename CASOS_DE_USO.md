# Casos de Uso Reales de Elasticsearch

## 🛒 E-Commerce: Búsqueda de Productos

### Problema
Una tienda online con millones de productos necesita:
- Búsqueda rápida y precisa
- Filtros múltiples (precio, marca, categoría)
- Autocompletado
- Sugerencias de productos similares
- Análisis de ventas

### Solución con Elasticsearch

**1. Búsqueda con filtros facetados:**
```json
GET /products/_search
{
  "query": {
    "bool": {
      "must": [
        { "multi_match": {
            "query": "gaming laptop",
            "fields": ["name^3", "description"]
          }
        }
      ],
      "filter": [
        { "range": { "price": { "gte": 500, "lte": 2000 } } },
        { "terms": { "brand.keyword": ["Dell", "HP", "Lenovo"] } },
        { "term": { "in_stock": true } }
      ]
    }
  },
  "aggs": {
    "brands": { "terms": { "field": "brand.keyword" } },
    "price_ranges": {
      "range": {
        "field": "price",
        "ranges": [
          { "to": 500 },
          { "from": 500, "to": 1000 },
          { "from": 1000 }
        ]
      }
    }
  }
}
```

**Beneficios:**
- Búsquedas en < 50ms
- Filtros dinámicos sin recargar página
- Contadores en tiempo real para cada filtro

---

## 📰 Portal de Noticias: Búsqueda de Artículos

### Problema
Un sitio de noticias necesita:
- Búsqueda full-text en artículos
- Búsqueda por fecha, autor, categoría
- Artículos relacionados
- Trending topics

### Solución con Elasticsearch

**1. Búsqueda con boost por recencia:**
```json
GET /articles/_search
{
  "query": {
    "function_score": {
      "query": {
        "multi_match": {
          "query": "inteligencia artificial",
          "fields": ["title^3", "content", "tags^2"]
        }
      },
      "functions": [
        {
          "gauss": {
            "published_at": {
              "origin": "now",
              "scale": "7d",
              "decay": 0.5
            }
          }
        }
      ]
    }
  }
}
```

**2. Artículos relacionados (More Like This):**
```json
GET /articles/_search
{
  "query": {
    "more_like_this": {
      "fields": ["title", "content"],
      "like": [
        {
          "_index": "articles",
          "_id": "123"
        }
      ],
      "min_term_freq": 1,
      "max_query_terms": 12
    }
  }
}
```

**3. Trending topics:**
```json
GET /articles/_search
{
  "size": 0,
  "query": {
    "range": {
      "published_at": {
        "gte": "now-24h"
      }
    }
  },
  "aggs": {
    "trending_tags": {
      "terms": {
        "field": "tags.keyword",
        "size": 10,
        "order": { "_count": "desc" }
      }
    }
  }
}
```

---

## 🏥 Sistema de Salud: Búsqueda de Registros Médicos

### Problema
Hospital necesita:
- Buscar pacientes por nombre, ID, historial
- Búsqueda de diagnósticos y tratamientos
- Alertas de medicamentos incompatibles
- Análisis epidemiológico

### Solución con Elasticsearch

**1. Búsqueda de pacientes:**
```json
GET /patients/_search
{
  "query": {
    "bool": {
      "should": [
        { "match": { "full_name": { "query": "juan perez", "boost": 3 } } },
        { "term": { "patient_id": { "value": "12345", "boost": 5 } } },
        { "match": { "email": "juan@example.com" } }
      ]
    }
  }
}
```

**2. Búsqueda de diagnósticos similares:**
```json
GET /medical_records/_search
{
  "query": {
    "match": {
      "diagnosis": {
        "query": "diabetes tipo 2",
        "fuzziness": "AUTO"
      }
    }
  },
  "aggs": {
    "common_treatments": {
      "terms": {
        "field": "treatment.keyword",
        "size": 10
      }
    }
  }
}
```

**3. Análisis de enfermedades por región:**
```json
GET /medical_records/_search
{
  "size": 0,
  "aggs": {
    "by_region": {
      "terms": { "field": "region.keyword" },
      "aggs": {
        "top_diagnoses": {
          "terms": { "field": "diagnosis.keyword" }
        }
      }
    }
  }
}
```

---

## 📊 Análisis de Logs (Stack ELK)

### Problema
Aplicación genera miles de logs por minuto:
- Necesita búsqueda rápida de errores
- Análisis de patrones
- Alertas en tiempo real
- Dashboard de métricas

### Solución con Elasticsearch

**1. Búsqueda de errores:**
```json
GET /logs-2024-*/_search
{
  "query": {
    "bool": {
      "must": [
        { "term": { "level": "ERROR" } },
        { "range": { "@timestamp": { "gte": "now-1h" } } }
      ],
      "should": [
        { "match": { "message": "OutOfMemoryError" } },
        { "match": { "message": "NullPointerException" } }
      ]
    }
  },
  "sort": [{ "@timestamp": "desc" }]
}
```

**2. Análisis de frecuencia de errores:**
```json
GET /logs-*/_search
{
  "size": 0,
  "query": {
    "range": { "@timestamp": { "gte": "now-24h" } }
  },
  "aggs": {
    "errors_over_time": {
      "date_histogram": {
        "field": "@timestamp",
        "calendar_interval": "hour"
      },
      "aggs": {
        "error_types": {
          "terms": { "field": "error_type.keyword" }
        }
      }
    }
  }
}
```

**3. Top servicios con errores:**
```json
GET /logs-*/_search
{
  "size": 0,
  "query": {
    "bool": {
      "must": [
        { "term": { "level": "ERROR" } },
        { "range": { "@timestamp": { "gte": "now-1d" } } }
      ]
    }
  },
  "aggs": {
    "by_service": {
      "terms": {
        "field": "service.name.keyword",
        "size": 10,
        "order": { "_count": "desc" }
      }
    }
  }
}
```

---

## 🔍 Motor de Búsqueda Interno (Documentación)

### Problema
Empresa con miles de documentos internos:
- Manuales técnicos
- Políticas y procedimientos
- Documentación de proyectos
- Búsqueda debe considerar permisos

### Solución con Elasticsearch

**1. Búsqueda con seguridad (Document Level Security):**
```json
GET /documents/_search
{
  "query": {
    "bool": {
      "must": [
        {
          "multi_match": {
            "query": "proceso de onboarding",
            "fields": ["title^2", "content", "tags"]
          }
        }
      ],
      "filter": [
        {
          "terms": {
            "permissions": ["user:john.doe", "department:engineering", "public"]
          }
        }
      ]
    }
  }
}
```

**2. Búsqueda con jerarquía de carpetas:**
```json
GET /documents/_search
{
  "query": {
    "bool": {
      "must": [
        { "match": { "content": "kubernetes" } }
      ],
      "filter": [
        { "prefix": { "path": "/engineering/devops/" } }
      ]
    }
  }
}
```

---

## 🏪 Sistema de Reservas (Restaurante/Hotel)

### Problema
- Búsqueda por ubicación
- Disponibilidad en tiempo real
- Filtros complejos (precio, amenidades, rating)
- Sugerencias basadas en historial

### Solución con Elasticsearch

**1. Búsqueda geoespacial:**
```json
GET /restaurants/_search
{
  "query": {
    "bool": {
      "must": [
        { "match": { "cuisine": "italian" } }
      ],
      "filter": [
        {
          "geo_distance": {
            "distance": "5km",
            "location": {
              "lat": 40.7128,
              "lon": -74.0060
            }
          }
        },
        { "range": { "rating": { "gte": 4.0 } } },
        { "term": { "has_availability": true } }
      ]
    }
  },
  "sort": [
    {
      "_geo_distance": {
        "location": {
          "lat": 40.7128,
          "lon": -74.0060
        },
        "order": "asc",
        "unit": "km"
      }
    },
    { "rating": "desc" }
  ]
}
```

**2. Disponibilidad en rangos de tiempo:**
```json
GET /hotels/_search
{
  "query": {
    "bool": {
      "must": [
        { "match": { "city": "New York" } }
      ],
      "filter": [
        {
          "script": {
            "script": {
              "source": """
                def checkIn = doc['check_in'].value;
                def checkOut = doc['check_out'].value;
                def reqCheckIn = params.requestedCheckIn;
                def reqCheckOut = params.requestedCheckOut;
                return checkOut < reqCheckIn || checkIn > reqCheckOut;
              """,
              "params": {
                "requestedCheckIn": "2024-06-01",
                "requestedCheckOut": "2024-06-05"
              }
            }
          }
        }
      ]
    }
  }
}
```

---

## 📱 Red Social: Búsqueda de Contenido

### Problema
- Búsqueda de posts, usuarios, hashtags
- Feed personalizado
- Contenido trending
- Búsqueda de influencers

### Solución con Elasticsearch

**1. Búsqueda de posts con engagement:**
```json
GET /posts/_search
{
  "query": {
    "function_score": {
      "query": {
        "multi_match": {
          "query": "artificial intelligence",
          "fields": ["content", "hashtags^2"]
        }
      },
      "functions": [
        {
          "field_value_factor": {
            "field": "likes_count",
            "factor": 0.1,
            "modifier": "log1p"
          }
        },
        {
          "field_value_factor": {
            "field": "comments_count",
            "factor": 0.2,
            "modifier": "log1p"
          }
        },
        {
          "gauss": {
            "created_at": {
              "origin": "now",
              "scale": "7d",
              "decay": 0.5
            }
          }
        }
      ],
      "score_mode": "sum"
    }
  }
}
```

**2. Búsqueda de usuarios influyentes:**
```json
GET /users/_search
{
  "query": {
    "bool": {
      "must": [
        { "match": { "bio": "developer javascript" } }
      ],
      "filter": [
        { "range": { "followers_count": { "gte": 1000 } } }
      ]
    }
  },
  "sort": [
    {
      "_script": {
        "type": "number",
        "script": {
          "source": "doc['followers_count'].value / Math.max(doc['following_count'].value, 1)"
        },
        "order": "desc"
      }
    }
  ]
}
```

**3. Trending hashtags:**
```json
GET /posts/_search
{
  "size": 0,
  "query": {
    "range": {
      "created_at": {
        "gte": "now-24h"
      }
    }
  },
  "aggs": {
    "trending_hashtags": {
      "terms": {
        "field": "hashtags.keyword",
        "size": 20,
        "order": { "_count": "desc" }
      },
      "aggs": {
        "total_engagement": {
          "sum": {
            "script": "doc['likes_count'].value + doc['comments_count'].value"
          }
        }
      }
    }
  }
}
```

---

## 🎯 Comparación: Elasticsearch vs SQL

| Característica | Elasticsearch | SQL Database |
|----------------|---------------|--------------|
| **Búsqueda Full-Text** | ✅ Excelente, nativo | ❌ Limitado, lento |
| **Velocidad en búsquedas** | ✅ Muy rápido (ms) | ⚠️ Depende de índices |
| **Escalabilidad horizontal** | ✅ Nativa | ⚠️ Compleja |
| **Transacciones ACID** | ❌ No soporta | ✅ Sí |
| **Agregaciones complejas** | ✅ Muy potentes | ✅ SQL avanzado |
| **Búsqueda geoespacial** | ✅ Nativa | ⚠️ Con extensiones |
| **Análisis de texto** | ✅ Muy avanzado | ❌ Básico |
| **Relaciones complejas** | ⚠️ Limitadas | ✅ JOINs nativos |
| **Consistencia** | ⚠️ Eventual | ✅ Inmediata |
| **Curva de aprendizaje** | ⚠️ Moderada | ✅ Familiar |

### ¿Cuándo usar Elasticsearch?

✅ **SÍ usar cuando:**
- Necesitas búsqueda full-text avanzada
- Análisis en tiempo real de grandes volúmenes
- Búsquedas con múltiples filtros y facetas
- Logging y análisis de eventos
- Búsquedas geoespaciales complejas
- Autocompletado y sugerencias

❌ **NO usar cuando:**
- Necesitas transacciones ACID críticas
- Relaciones complejas entre entidades
- Datos altamente estructurados y relacionales
- Operaciones que requieren consistencia inmediata
- Presupuesto/recursos limitados (puede requerir más infraestructura)

### Arquitectura Híbrida (Recomendado)

Muchas aplicaciones usan **ambos**:

```
┌─────────────┐
│   Frontend  │
└──────┬──────┘
       │
   ┌───▼────┐
   │  API   │
   └───┬────┘
       │
    ┌──┴──────────────┐
    │                 │
┌───▼────┐    ┌──────▼─────┐
│ SQL DB │    │ Elasticsearch│
│        │◄───┤             │
│ Source │    │  Search     │
│ Truth  │    │  Index      │
└────────┘    └─────────────┘
```

**Flujo:**
1. Datos se escriben en SQL (source of truth)
2. Se sincronizan a Elasticsearch (para búsqueda)
3. Búsquedas rápidas desde Elasticsearch
4. Operaciones transaccionales en SQL
