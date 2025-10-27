const express = require('express');
const cors = require('cors');
const { Client } = require('@elastic/elasticsearch');

const app = express();
const PORT = process.env.PORT || 3000;

// Configurar Elasticsearch
const esClient = new Client({
  node: process.env.ELASTICSEARCH_NODE || 'http://localhost:9200',
});

// Middleware
app.use(cors());
app.use(express.json());

// Index name
const INDEX_NAME = 'products';

// Health check
app.get('/health', async (req, res) => {
  try {
    const health = await esClient.cluster.health();
    res.json({
      status: 'ok',
      elasticsearch: health,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
});

// Crear índice con mapping
async function createIndex() {
  try {
    const indexExists = await esClient.indices.exists({ index: INDEX_NAME });
    
    if (!indexExists) {
      await esClient.indices.create({
        index: INDEX_NAME,
        body: {
          mappings: {
            properties: {
              name: {
                type: 'text',
                fields: {
                  keyword: { type: 'keyword' }
                }
              },
              description: { type: 'text' },
              price: { type: 'float' },
              category: {
                type: 'text',
                fields: {
                  keyword: { type: 'keyword' }
                }
              },
              brand: {
                type: 'text',
                fields: {
                  keyword: { type: 'keyword' }
                }
              },
              tags: { type: 'keyword' },
              in_stock: { type: 'boolean' },
              rating: { type: 'float' },
              created_at: { type: 'date' },
            },
          },
        },
      });
      console.log(`Índice '${INDEX_NAME}' creado exitosamente`);
    }
  } catch (error) {
    console.error('Error creando índice:', error);
  }
}

// Datos de ejemplo
const sampleProducts = [
  {
    name: 'MacBook Pro 16"',
    description: 'Laptop profesional con chip M2 Pro, 16GB RAM, 512GB SSD. Perfecta para desarrollo y diseño.',
    price: 2499.99,
    category: 'electronics',
    brand: 'Apple',
    tags: ['laptop', 'professional', 'development', 'design'],
    in_stock: true,
    rating: 4.8,
    created_at: new Date('2024-01-15'),
  },
  {
    name: 'Dell XPS 15 Gaming',
    description: 'Laptop gaming de alto rendimiento con RTX 4060, 32GB RAM, perfecta para juegos y edición de video.',
    price: 1899.99,
    category: 'electronics',
    brand: 'Dell',
    tags: ['laptop', 'gaming', 'video-editing', 'rtx'],
    in_stock: true,
    rating: 4.6,
    created_at: new Date('2024-02-10'),
  },
  {
    name: 'iPhone 15 Pro',
    description: 'Smartphone premium con chip A17 Pro, cámara de 48MP, titanio. El mejor iPhone.',
    price: 999.99,
    category: 'electronics',
    brand: 'Apple',
    tags: ['smartphone', 'mobile', '5g', 'camera'],
    in_stock: true,
    rating: 4.9,
    created_at: new Date('2024-03-01'),
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    description: 'Flagship Android con S-Pen, cámara de 200MP, pantalla AMOLED de 6.8 pulgadas.',
    price: 1199.99,
    category: 'electronics',
    brand: 'Samsung',
    tags: ['smartphone', 'android', '5g', 'camera', 's-pen'],
    in_stock: false,
    rating: 4.7,
    created_at: new Date('2024-03-15'),
  },
  {
    name: 'Sony WH-1000XM5',
    description: 'Audífonos con cancelación de ruido líder en la industria. Sonido premium y comodidad.',
    price: 399.99,
    category: 'audio',
    brand: 'Sony',
    tags: ['headphones', 'noise-cancelling', 'wireless', 'premium'],
    in_stock: true,
    rating: 4.9,
    created_at: new Date('2024-01-20'),
  },
  {
    name: 'AirPods Pro 2',
    description: 'Audífonos inalámbricos con cancelación activa de ruido y audio espacial.',
    price: 249.99,
    category: 'audio',
    brand: 'Apple',
    tags: ['earbuds', 'noise-cancelling', 'wireless'],
    in_stock: true,
    rating: 4.8,
    created_at: new Date('2024-02-05'),
  },
  {
    name: 'LG OLED C3 55"',
    description: 'Smart TV OLED 4K con IA, gaming a 120Hz, perfecto para PS5 y Xbox Series X.',
    price: 1499.99,
    category: 'electronics',
    brand: 'LG',
    tags: ['tv', 'oled', '4k', 'gaming', 'smart-tv'],
    in_stock: true,
    rating: 4.7,
    created_at: new Date('2024-01-10'),
  },
  {
    name: 'Logitech MX Master 3S',
    description: 'Mouse ergonómico para productividad con scroll magnético y 8K DPI.',
    price: 99.99,
    category: 'accessories',
    brand: 'Logitech',
    tags: ['mouse', 'wireless', 'productivity', 'ergonomic'],
    in_stock: true,
    rating: 4.8,
    created_at: new Date('2024-02-20'),
  },
  {
    name: 'Keychron K8 Pro',
    description: 'Teclado mecánico inalámbrico con switches hot-swappable y RGB.',
    price: 129.99,
    category: 'accessories',
    brand: 'Keychron',
    tags: ['keyboard', 'mechanical', 'wireless', 'rgb'],
    in_stock: true,
    rating: 4.6,
    created_at: new Date('2024-03-05'),
  },
  {
    name: 'iPad Pro 12.9" M2',
    description: 'Tablet profesional con chip M2, pantalla Liquid Retina XDR, soporte para Apple Pencil.',
    price: 1099.99,
    category: 'electronics',
    brand: 'Apple',
    tags: ['tablet', 'professional', 'drawing', 'productivity'],
    in_stock: true,
    rating: 4.9,
    created_at: new Date('2024-01-25'),
  },
];

// Endpoint para cargar datos de ejemplo
app.post('/api/seed', async (req, res) => {
  try {
    await createIndex();

    // Eliminar datos existentes
    await esClient.deleteByQuery({
      index: INDEX_NAME,
      body: {
        query: { match_all: {} },
      },
    });

    // Insertar productos de ejemplo
    const operations = sampleProducts.flatMap((doc) => [
      { index: { _index: INDEX_NAME } },
      doc,
    ]);

    const bulkResponse = await esClient.bulk({
      refresh: true,
      operations,
    });

    if (bulkResponse.errors) {
      const erroredDocuments = [];
      bulkResponse.items.forEach((action, i) => {
        const operation = Object.keys(action)[0];
        if (action[operation].error) {
          erroredDocuments.push({
            status: action[operation].status,
            error: action[operation].error,
            operation: operations[i * 2],
            document: operations[i * 2 + 1],
          });
        }
      });
      console.log('Errores al insertar documentos:', erroredDocuments);
    }

    res.json({
      success: true,
      message: `${sampleProducts.length} productos insertados exitosamente`,
    });
  } catch (error) {
    console.error('Error al cargar datos:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Búsqueda de productos
app.get('/api/search', async (req, res) => {
  try {
    const {
      q = '',
      category,
      minPrice,
      maxPrice,
      page = 1,
      size = 10,
    } = req.query;

    const must = [];
    const filter = [];

    // Búsqueda de texto en múltiples campos
    if (q) {
      must.push({
        multi_match: {
          query: q,
          fields: ['name^3', 'description^2', 'brand', 'tags^2'],
          fuzziness: 'AUTO',
        },
      });
    }

    // Filtrar por categoría
    if (category) {
      filter.push({
        term: { 'category.keyword': category },
      });
    }

    // Filtrar por rango de precio
    const priceRange = {};
    if (minPrice) priceRange.gte = parseFloat(minPrice);
    if (maxPrice) priceRange.lte = parseFloat(maxPrice);
    if (Object.keys(priceRange).length > 0) {
      filter.push({
        range: { price: priceRange },
      });
    }

    const from = (page - 1) * size;

    const response = await esClient.search({
      index: INDEX_NAME,
      body: {
        from,
        size,
        query: {
          bool: {
            must: must.length > 0 ? must : [{ match_all: {} }],
            filter,
          },
        },
        sort: [{ _score: 'desc' }, { rating: 'desc' }],
        highlight: {
          fields: {
            name: {},
            description: {},
          },
        },
      },
    });

    const results = response.hits.hits.map((hit) => ({
      id: hit._id,
      score: hit._score,
      ...hit._source,
      highlights: hit.highlight,
    }));

    console.log(`Búsqueda realizada: ${q || 'sin query'} - ${results.length} resultados encontrados`);

    res.json({
      total: response.hits.total.value,
      page: parseInt(page),
      size: parseInt(size),
      results,
    });
  } catch (error) {
    console.error('Error en búsqueda:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Agregar un producto
app.post('/api/products', async (req, res) => {
  try {
    const product = {
      ...req.body,
      created_at: new Date(),
    };

    const response = await esClient.index({
      index: INDEX_NAME,
      body: product,
      refresh: true,
    });

    res.json({
      success: true,
      id: response._id,
      product,
    });
  } catch (error) {
    console.error('Error al agregar producto:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Obtener un producto por ID
app.get('/api/products/:id', async (req, res) => {
  try {
    const response = await esClient.get({
      index: INDEX_NAME,
      id: req.params.id,
    });

    res.json({
      id: response._id,
      ...response._source,
    });
  } catch (error) {
    if (error.statusCode === 404) {
      res.status(404).json({
        success: false,
        message: 'Producto no encontrado',
      });
    } else {
      console.error('Error al obtener producto:', error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
});

// Eliminar un producto
app.delete('/api/products/:id', async (req, res) => {
  try {
    await esClient.delete({
      index: INDEX_NAME,
      id: req.params.id,
      refresh: true,
    });

    res.json({
      success: true,
      message: 'Producto eliminado',
    });
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Agregaciones (estadísticas)
app.get('/api/aggregations', async (req, res) => {
  try {
    const response = await esClient.search({
      index: INDEX_NAME,
      body: {
        size: 0,
        aggs: {
          categories: {
            terms: {
              field: 'category.keyword',
              size: 10,
            },
          },
          brands: {
            terms: {
              field: 'brand.keyword',
              size: 10,
            },
          },
          price_stats: {
            stats: {
              field: 'price',
            },
          },
          price_ranges: {
            range: {
              field: 'price',
              ranges: [
                { to: 100, key: 'budget' },
                { from: 100, to: 500, key: 'mid-range' },
                { from: 500, to: 1000, key: 'premium' },
                { from: 1000, key: 'luxury' },
              ],
            },
          },
          avg_rating: {
            avg: {
              field: 'rating',
            },
          },
        },
      },
    });

    res.json({
      categories: response.aggregations.categories.buckets,
      brands: response.aggregations.brands.buckets,
      price_stats: response.aggregations.price_stats,
      price_ranges: response.aggregations.price_ranges.buckets,
      avg_rating: response.aggregations.avg_rating.value,
    });
  } catch (error) {
    console.error('Error en agregaciones:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Inicializar aplicación
async function startServer() {
  try {
    // Esperar a que Elasticsearch esté listo
    let retries = 30;
    while (retries > 0) {
      try {
        await esClient.ping();
        console.log('✅ Conectado a Elasticsearch');
        break;
      } catch (error) {
        console.log('⏳ Esperando a Elasticsearch...');
        await new Promise((resolve) => setTimeout(resolve, 2000));
        retries--;
      }
    }

    if (retries === 0) {
      throw new Error('No se pudo conectar a Elasticsearch');
    }

    // Crear índice si no existe
    await createIndex();

    // Iniciar servidor
    app.listen(PORT, () => {
      console.log(`🚀 API corriendo en http://localhost:${PORT}`);
      console.log(`📊 Kibana disponible en http://localhost:5601`);
      console.log(`🔍 Elasticsearch disponible en http://localhost:9200`);
    });
  } catch (error) {
    console.error('Error al iniciar servidor:', error);
    process.exit(1);
  }
}

startServer();
