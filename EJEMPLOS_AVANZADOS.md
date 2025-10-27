# Ejemplos Avanzados de Elasticsearch

## 🔍 Búsquedas Complejas

### 1. Búsqueda con Fuzzy (Tolerancia a errores)

Útil cuando los usuarios cometen errores de tipeo:

```json
GET /products/_search
{
  "query": {
    "match": {
      "name": {
        "query": "laptp",
        "fuzziness": "AUTO",
        "prefix_length": 2
      }
    }
  }
}
```

**Explicación:**
- `fuzziness: AUTO`: Permite 1-2 caracteres de diferencia según longitud
- `prefix_length: 2`: Los primeros 2 caracteres deben coincidir exactamente

### 2. Búsqueda Multi-Match con Boosting

Da más peso a ciertos campos:

```json
GET /products/_search
{
  "query": {
    "multi_match": {
      "query": "gaming laptop",
      "fields": [
        "name^3",
        "description^2",
        "tags",
        "brand"
      ],
      "type": "best_fields",
      "tie_breaker": 0.3
    }
  }
}
```

**Explicación:**
- `name^3`: El campo name tiene 3x más peso
- `description^2`: 2x más peso
- `tie_breaker`: Considera otros campos que también coinciden

### 3. Búsqueda con Highlight

Resalta los términos encontrados:

```json
GET /products/_search
{
  "query": {
    "match": {
      "description": "wireless headphones"
    }
  },
  "highlight": {
    "fields": {
      "description": {
        "pre_tags": ["<strong>"],
        "post_tags": ["</strong>"],
        "fragment_size": 150,
        "number_of_fragments": 3
      }
    }
  }
}
```

**Resultado:**
```json
{
  "hits": {
    "hits": [
      {
        "_source": { "description": "Amazing wireless headphones..." },
        "highlight": {
          "description": [
            "Amazing <strong>wireless</strong> <strong>headphones</strong> with..."
          ]
        }
      }
    ]
  }
}
```

### 4. Búsqueda con Phrase Match

Busca frases exactas:

```json
GET /products/_search
{
  "query": {
    "match_phrase": {
      "description": {
        "query": "noise cancelling",
        "slop": 2
      }
    }
  }
}
```

**Explicación:**
- `slop: 2`: Permite hasta 2 palabras entre "noise" y "cancelling"
- Coincide con: "noise cancelling", "noise reduction cancelling"

### 5. Bool Query Compleja

Combinación avanzada de condiciones:

```json
GET /products/_search
{
  "query": {
    "bool": {
      "must": [
        {
          "multi_match": {
            "query": "laptop",
            "fields": ["name", "description"]
          }
        }
      ],
      "filter": [
        {
          "range": {
            "price": {
              "gte": 500,
              "lte": 2000
            }
          }
        },
        {
          "term": {
            "in_stock": true
          }
        }
      ],
      "should": [
        { "term": { "brand.keyword": "Apple" } },
        { "term": { "brand.keyword": "Dell" } },
        { "range": { "rating": { "gte": 4.5 } } }
      ],
      "minimum_should_match": 1,
      "must_not": [
        { "term": { "category.keyword": "refurbished" } }
      ]
    }
  }
}
```

## 📊 Agregaciones Avanzadas

### 1. Agregación Anidada con Sub-Agregaciones

```json
GET /products/_search
{
  "size": 0,
  "aggs": {
    "categories": {
      "terms": {
        "field": "category.keyword",
        "size": 10
      },
      "aggs": {
        "avg_price": {
          "avg": {
            "field": "price"
          }
        },
        "price_ranges": {
          "range": {
            "field": "price",
            "ranges": [
              { "to": 100 },
              { "from": 100, "to": 500 },
              { "from": 500 }
            ]
          }
        },
        "top_brands": {
          "terms": {
            "field": "brand.keyword",
            "size": 3
          }
        }
      }
    }
  }
}
```

**Resultado:**
```json
{
  "aggregations": {
    "categories": {
      "buckets": [
        {
          "key": "electronics",
          "doc_count": 50,
          "avg_price": { "value": 899.99 },
          "price_ranges": {
            "buckets": [
              { "to": 100, "doc_count": 5 },
              { "from": 100, "to": 500, "doc_count": 25 },
              { "from": 500, "doc_count": 20 }
            ]
          },
          "top_brands": {
            "buckets": [
              { "key": "Apple", "doc_count": 15 },
              { "key": "Samsung", "doc_count": 12 }
            ]
          }
        }
      ]
    }
  }
}
```

### 2. Date Histogram para Análisis Temporal

```json
GET /products/_search
{
  "size": 0,
  "aggs": {
    "sales_over_time": {
      "date_histogram": {
        "field": "created_at",
        "calendar_interval": "month",
        "format": "yyyy-MM"
      },
      "aggs": {
        "total_revenue": {
          "sum": {
            "field": "price"
          }
        },
        "avg_rating": {
          "avg": {
            "field": "rating"
          }
        }
      }
    }
  }
}
```

### 3. Percentiles para Análisis Estadístico

```json
GET /products/_search
{
  "size": 0,
  "aggs": {
    "price_percentiles": {
      "percentiles": {
        "field": "price",
        "percents": [25, 50, 75, 95, 99]
      }
    }
  }
}
```

**Resultado:**
```json
{
  "aggregations": {
    "price_percentiles": {
      "values": {
        "25.0": 149.99,
        "50.0": 399.99,
        "75.0": 899.99,
        "95.0": 1899.99,
        "99.0": 2499.99
      }
    }
  }
}
```

## 🎯 Sugerencias y Autocompletado

### 1. Suggester para Corrección de Términos

```json
POST /products/_search
{
  "suggest": {
    "product_suggestion": {
      "text": "laptp",
      "term": {
        "field": "name"
      }
    }
  }
}
```

### 2. Completion Suggester (Autocompletado)

Primero, definir mapping especial:

```json
PUT /products
{
  "mappings": {
    "properties": {
      "name_suggest": {
        "type": "completion"
      }
    }
  }
}
```

Luego, buscar sugerencias:

```json
POST /products/_search
{
  "suggest": {
    "name_autocomplete": {
      "prefix": "lap",
      "completion": {
        "field": "name_suggest",
        "size": 5,
        "fuzzy": {
          "fuzziness": 2
        }
      }
    }
  }
}
```

## 🗺️ Búsquedas Geoespaciales

### 1. Geo Distance Query

Buscar dentro de un radio:

```json
GET /stores/_search
{
  "query": {
    "bool": {
      "filter": {
        "geo_distance": {
          "distance": "10km",
          "location": {
            "lat": 40.7128,
            "lon": -74.0060
          }
        }
      }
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
    }
  ]
}
```

### 2. Geo Bounding Box

Buscar dentro de un área rectangular:

```json
GET /stores/_search
{
  "query": {
    "bool": {
      "filter": {
        "geo_bounding_box": {
          "location": {
            "top_left": {
              "lat": 40.8,
              "lon": -74.1
            },
            "bottom_right": {
              "lat": 40.6,
              "lon": -73.9
            }
          }
        }
      }
    }
  }
}
```

## 🔐 Búsquedas con Permisos y Seguridad

### Document Level Security

```json
GET /products/_search
{
  "query": {
    "bool": {
      "must": [
        { "match": { "name": "laptop" } }
      ],
      "filter": [
        {
          "terms": {
            "visibility": ["public", "user:123"]
          }
        }
      ]
    }
  }
}
```

## 📈 Pipeline Aggregations

Agregaciones que procesan resultados de otras agregaciones:

```json
GET /sales/_search
{
  "size": 0,
  "aggs": {
    "sales_per_month": {
      "date_histogram": {
        "field": "date",
        "calendar_interval": "month"
      },
      "aggs": {
        "total_sales": {
          "sum": {
            "field": "amount"
          }
        },
        "cumulative_sales": {
          "cumulative_sum": {
            "buckets_path": "total_sales"
          }
        },
        "sales_derivative": {
          "derivative": {
            "buckets_path": "total_sales"
          }
        }
      }
    },
    "avg_monthly_sales": {
      "avg_bucket": {
        "buckets_path": "sales_per_month>total_sales"
      }
    }
  }
}
```

## 🔄 Re-indexación con Transformación

```json
POST _reindex
{
  "source": {
    "index": "old_products",
    "query": {
      "range": {
        "created_at": {
          "gte": "2024-01-01"
        }
      }
    }
  },
  "dest": {
    "index": "new_products"
  },
  "script": {
    "source": "ctx._source.price = ctx._source.price * 1.1",
    "lang": "painless"
  }
}
```

## 🎨 Rescore para Mejorar Relevancia

Re-calcula el score de los top resultados:

```json
GET /products/_search
{
  "query": {
    "match": {
      "description": "laptop"
    }
  },
  "rescore": {
    "window_size": 50,
    "query": {
      "rescore_query": {
        "function_score": {
          "field_value_factor": {
            "field": "rating",
            "factor": 1.2,
            "modifier": "sqrt"
          }
        }
      },
      "query_weight": 0.7,
      "rescore_query_weight": 1.3
    }
  }
}
```

## 💡 Function Score para Scoring Personalizado

```json
GET /products/_search
{
  "query": {
    "function_score": {
      "query": {
        "match": {
          "name": "laptop"
        }
      },
      "functions": [
        {
          "filter": { "term": { "in_stock": true } },
          "weight": 2
        },
        {
          "field_value_factor": {
            "field": "rating",
            "factor": 1.5,
            "modifier": "sqrt"
          }
        },
        {
          "gauss": {
            "price": {
              "origin": "800",
              "scale": "200",
              "decay": 0.5
            }
          }
        },
        {
          "random_score": {
            "seed": 10,
            "field": "_seq_no"
          },
          "weight": 0.1
        }
      ],
      "score_mode": "sum",
      "boost_mode": "multiply"
    }
  }
}
```

**Explicación:**
- Duplica score si está en stock
- Aumenta score según rating
- Prefiere productos cerca de $800
- Añade aleatoriedad para diversidad
- Combina todos los factores multiplicando

## 🚀 Consejos de Optimización

1. **Usa `_source` filtering** para devolver solo campos necesarios:
   ```json
   {
     "_source": ["name", "price"],
     "query": { "match_all": {} }
   }
   ```

2. **Post Filter** para no afectar agregaciones:
   ```json
   {
     "query": { "match_all": {} },
     "post_filter": { "term": { "category": "electronics" } },
     "aggs": { "all_categories": { "terms": { "field": "category" } } }
   }
   ```

3. **Scroll API** para grandes volúmenes de datos:
   ```json
   POST /products/_search?scroll=1m
   {
     "size": 100,
     "query": { "match_all": {} }
   }
   ```

4. **Search Template** para queries reutilizables:
   ```json
   POST _scripts/product_search
   {
     "script": {
       "lang": "mustache",
       "source": {
         "query": {
           "bool": {
             "must": { "match": { "{{field}}": "{{value}}" } }
           }
         }
       }
     }
   }
   ```
