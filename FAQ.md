# ❓ Preguntas Frecuentes (FAQ)

## General

### ¿Qué es Elasticsearch?
Elasticsearch es un motor de búsqueda y análisis distribuido, open-source, construido sobre Apache Lucene. Permite almacenar, buscar y analizar grandes volúmenes de datos casi en tiempo real.

### ¿Para qué sirve Elasticsearch?
- Búsquedas full-text ultra rápidas
- Análisis de logs (con el stack ELK)
- Análisis de datos en tiempo real
- Búsquedas con autocompletado
- Sistemas de recomendación
- Análisis de seguridad (SIEM)

### ¿Es Elasticsearch una base de datos?
No exactamente. Aunque puede almacenar datos, **NO es un reemplazo para bases de datos relacionales**. Es mejor usarlo como:
- Motor de búsqueda complementario
- Sistema de análisis
- Cache de búsqueda

**Importante:** No debe ser tu única fuente de verdad (source of truth) para datos críticos.

---

## Conceptos Básicos

### ¿Qué es un índice?
Un índice es similar a una base de datos en SQL. Contiene documentos que comparten características similares. Ejemplo: `products`, `users`, `logs-2024`.

### ¿Qué es un documento?
Un documento es la unidad básica de información, expresada en JSON. Es similar a una fila en una tabla SQL.

```json
{
  "_id": "123",
  "name": "Laptop",
  "price": 999,
  "category": "electronics"
}
```

### ¿Qué es un shard?
Un shard es una división del índice. Permite:
- Distribuir datos en múltiples nodos
- Paralelizar operaciones
- Escalar horizontalmente

Por defecto, un índice se divide en **1 shard primario** (configurable).

### ¿Qué es una réplica?
Una réplica es una copia de un shard. Proporciona:
- **Alta disponibilidad**: Si un nodo falla
- **Mejor rendimiento**: Más capacidad de lectura

---

## Comparación con Otras Tecnologías

### ¿Elasticsearch vs SQL?

| Aspecto | Elasticsearch | SQL |
|---------|--------------|-----|
| **Búsqueda texto** | ⭐⭐⭐⭐⭐ | ⭐⭐ |
| **Velocidad búsqueda** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| **Transacciones** | ⭐ | ⭐⭐⭐⭐⭐ |
| **Relaciones** | ⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Escalabilidad** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| **Consistencia** | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ |

**Conclusión:** Úsalos juntos. SQL para datos críticos, Elasticsearch para búsquedas.

### ¿Elasticsearch vs MongoDB?

- **MongoDB**: Base de datos NoSQL orientada a documentos
- **Elasticsearch**: Motor de búsqueda y análisis

MongoDB es mejor para:
- Almacenamiento de datos primario
- Operaciones CRUD complejas
- Transacciones

Elasticsearch es mejor para:
- Búsquedas full-text
- Análisis de datos
- Agregaciones complejas

### ¿Elasticsearch vs Solr?

Ambos se basan en Apache Lucene, pero:

**Elasticsearch:**
- Más fácil de configurar
- Mejor API REST
- Mejor integración con Kibana
- Más popular actualmente

**Solr:**
- Más maduro
- Más opciones de configuración
- Mejor para casos muy específicos

---

## Uso y Desarrollo

### ¿Cómo funciona la búsqueda?

1. **Tokenización**: Divide el texto en términos
   ```
   "Gaming Laptop" → ["gaming", "laptop"]
   ```

2. **Análisis**: Normaliza términos
   ```
   ["gaming", "laptop"] → ["game", "laptop"]
   ```

3. **Inverted Index**: Busca documentos que contienen esos términos
   ```
   "game" → [doc1, doc5, doc7]
   "laptop" → [doc1, doc2, doc7]
   ```

4. **Scoring**: Calcula relevancia (BM25)

5. **Retorna**: Los documentos más relevantes

### ¿Qué es el score?

El **_score** indica qué tan relevante es un documento para la búsqueda. Se calcula basándose en:
- **TF (Term Frequency)**: Cuántas veces aparece el término
- **IDF (Inverse Document Frequency)**: Qué tan raro es el término
- **Field Length**: Longitud del campo

Mayor score = más relevante.

### ¿Cuándo usar `match` vs `term`?

**`match`** (Analizado):
```json
{
  "query": {
    "match": { "description": "Gaming Laptop" }
  }
}
```
- Usa análisis (tokenización, lowercase, etc.)
- Para búsquedas full-text
- Busca: "gaming" OR "laptop"

**`term`** (Exacto):
```json
{
  "query": {
    "term": { "category.keyword": "electronics" }
  }
}
```
- Sin análisis
- Búsqueda exacta
- Para filtros, categorías, IDs

### ¿Qué es `bool` query?

Permite combinar múltiples condiciones:

```json
{
  "query": {
    "bool": {
      "must": [...]      // AND (afecta score)
      "filter": [...]    // AND (no afecta score)
      "should": [...]    // OR
      "must_not": [...]  // NOT
    }
  }
}
```

---

## Configuración y Despliegue

### ¿Cuánta RAM necesita Elasticsearch?

**Mínimo:**
- Desarrollo: 2GB
- Producción pequeña: 8GB
- Producción media: 16-32GB
- Producción grande: 64GB+

**Regla de oro:** Asigna 50% de RAM a heap, máximo 32GB.

```yaml
ES_JAVA_OPTS=-Xms4g -Xmx4g  # Para 8GB RAM total
```

### ¿Cuántos shards debo usar?

**Regla general:**
- **1 shard** por cada 10-50GB de datos
- **Menos es mejor**: Más shards = más overhead

Ejemplo:
- 10GB de datos = 1 shard
- 100GB de datos = 2-3 shards
- 1TB de datos = 20-30 shards

### ¿Cuántas réplicas necesito?

**Desarrollo:** 0 réplicas (más rápido)
**Producción:** 1-2 réplicas mínimo

```json
{
  "settings": {
    "number_of_shards": 1,
    "number_of_replicas": 1
  }
}
```

### ¿Cómo hago backup?

Usa **Snapshots**:

```bash
# Configurar repositorio
PUT /_snapshot/my_backup
{
  "type": "fs",
  "settings": {
    "location": "/mount/backups"
  }
}

# Crear snapshot
PUT /_snapshot/my_backup/snapshot_1?wait_for_completion=true

# Restaurar
POST /_snapshot/my_backup/snapshot_1/_restore
```

---

## Performance y Optimización

### ¿Por qué mis búsquedas son lentas?

**Causas comunes:**
1. **Demasiados shards**: Reduce el número
2. **Queries complejas**: Simplifica o usa cache
3. **Sin filtros**: Usa `filter` en vez de `must`
4. **Mucha data sin paginar**: Usa `size` y `from`
5. **Hardware insuficiente**: Aumenta RAM/CPU

### ¿Cómo optimizo indexación masiva?

```json
// Desactiva refresh durante bulk
PUT /my_index/_settings
{
  "index.refresh_interval": "-1",
  "index.number_of_replicas": 0
}

// Haz bulk insert

// Reactiva refresh
PUT /my_index/_settings
{
  "index.refresh_interval": "1s",
  "index.number_of_replicas": 1
}

// Fuerza refresh
POST /my_index/_refresh
```

### ¿Qué es el refresh interval?

El **refresh interval** (por defecto 1s) hace visible los cambios:

```json
PUT /my_index/_settings
{
  "index.refresh_interval": "30s"  // Menos frecuente = más rápido
}
```

- **1s**: Casi tiempo real (por defecto)
- **30s**: Mejor para indexación masiva
- **-1**: Desactivado (máxima velocidad escritura)

---

## Troubleshooting

### Mi cluster está amarillo, ¿qué hago?

**Amarillo** = Shards primarios OK, pero faltan réplicas.

**Solución en desarrollo:**
```json
PUT /my_index/_settings
{
  "number_of_replicas": 0
}
```

**En producción:** Añade más nodos.

### Mi cluster está rojo, ¿qué hago?

**Rojo** = Algunos shards primarios no asignados.

**Pasos:**
1. Verifica logs: `docker-compose logs elasticsearch`
2. Verifica estado: `GET /_cluster/health?pretty`
3. Verifica shards: `GET /_cat/shards?v`
4. Intenta reasignar: `POST /_cluster/reroute`

### Error: "Out of memory"

**Soluciones:**
1. Aumenta heap size en `docker-compose.yml`:
   ```yaml
   ES_JAVA_OPTS=-Xms2g -Xmx2g
   ```

2. Limita búsquedas concurrentes

3. Añade más RAM al servidor

### Error: "Circuit breaker"

Elasticsearch protege contra OOM:

```bash
GET /_nodes/stats/breaker
```

**Solución:**
- Reduce `size` en búsquedas
- Aumenta circuit breaker limits (con cuidado)
- Añade más RAM

---

## Seguridad

### ¿Elasticsearch es seguro por defecto?

**NO.** En este ejemplo, la seguridad está desactivada:
```yaml
xpack.security.enabled=false
```

**En producción DEBES:**
1. Habilitar X-Pack Security
2. Configurar TLS/SSL
3. Crear usuarios y roles
4. Usar firewall

### ¿Cómo habilito autenticación?

```yaml
# docker-compose.yml
environment:
  - xpack.security.enabled=true
  - ELASTIC_PASSWORD=tu_password_seguro
```

Luego:
```bash
curl -u elastic:tu_password_seguro http://localhost:9200
```

---

## Kibana

### ¿Qué es Kibana?

Kibana es la interfaz gráfica de Elasticsearch. Permite:
- Visualizar datos
- Crear dashboards
- Ejecutar queries (Dev Tools)
- Análisis de logs

### ¿Cómo uso Dev Tools?

1. Abre Kibana: `http://localhost:5601`
2. Ve al menú → Dev Tools
3. Escribe queries en el panel izquierdo
4. Presiona ▶️ o `Ctrl+Enter`

### ¿Puedo usar Kibana sin conocer queries?

Sí. Kibana tiene:
- **Discover**: Explorador de datos visual
- **Dashboard**: Tableros interactivos
- **Visualize**: Gráficos sin código

---

## Integración

### ¿Cómo integro Elasticsearch con mi app?

**Clientes oficiales:**
- JavaScript/Node.js: `@elastic/elasticsearch`
- Python: `elasticsearch-py`
- Java: `elasticsearch-java`
- Ruby, Go, PHP, .NET, etc.

**Ejemplo Node.js:**
```javascript
const { Client } = require('@elastic/elasticsearch');
const client = new Client({ node: 'http://localhost:9200' });

const result = await client.search({
  index: 'products',
  query: { match: { name: 'laptop' } }
});
```

### ¿Puedo usar Elasticsearch con React/Vue/Angular?

**NO directamente.** Por seguridad, nunca expongas Elasticsearch al frontend.

**Arquitectura correcta:**
```
Frontend (React) → API Backend (Node/Python) → Elasticsearch
```

---

## Costo y Licenciamiento

### ¿Elasticsearch es gratis?

**Sí**, con limitaciones:

- **Open Source**: Gratis, pero sin X-Pack avanzado
- **Basic**: Gratis con algunas features de X-Pack
- **Gold/Platinum/Enterprise**: Pago ($$$)

### ¿Elastic Cloud vs Self-Hosted?

**Elastic Cloud (SaaS):**
- ✅ Más fácil
- ✅ Actualizaciones automáticas
- ❌ Más caro
- ❌ Menos control

**Self-Hosted:**
- ✅ Más barato (solo infraestructura)
- ✅ Control total
- ❌ Requiere mantenimiento
- ❌ Tú manejas actualizaciones

---

## Recursos de Aprendizaje

### ¿Dónde aprendo más?

**Documentación Oficial:**
- [Elasticsearch Guide](https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html)
- [Kibana Guide](https://www.elastic.co/guide/en/kibana/current/index.html)

**Cursos:**
- [Elastic Training](https://www.elastic.co/training/)
- Udemy, Coursera, Pluralsight

**Comunidad:**
- [Elastic Forum](https://discuss.elastic.co/)
- Stack Overflow
- Reddit r/elasticsearch

### ¿Qué debo aprender primero?

1. **Básico:**
   - Conceptos: Index, Document, Shard
   - Operaciones CRUD
   - Búsquedas simples (`match`, `term`)

2. **Intermedio:**
   - Bool queries
   - Agregaciones básicas
   - Mapping y análisis

3. **Avanzado:**
   - Function score
   - Pipeline aggregations
   - Clustering y sharding
   - Performance tuning

---

## Este Proyecto

### ¿Cómo inicio el proyecto?

```bash
# Opción 1: Script automático
./start.sh

# Opción 2: Manual
docker-compose up -d
curl -X POST http://localhost:3000/api/seed
```

### ¿Los datos persisten?

**Sí**, en un volumen Docker:
```yaml
volumes:
  elasticsearch-data:  # Datos persisten aquí
```

Para eliminar datos:
```bash
docker-compose down -v
```

### ¿Puedo modificar la API?

**Sí.** El código está en `api/index.js` y se recarga automáticamente con nodemon.

### ¿Puedo añadir más datos de ejemplo?

**Sí.** Modifica el array `sampleProducts` en `api/index.js` y vuelve a ejecutar:
```bash
curl -X POST http://localhost:3000/api/seed
```

---

¿Más preguntas? Abre un issue o consulta la documentación oficial! 🚀
