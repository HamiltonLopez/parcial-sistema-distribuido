
# Sistema de Gestión de Paquetes Distribuido

## Descripción del Proyecto

Este proyecto implementa un sistema distribuido para la gestión de paquetes, diseñado con arquitectura de microservicios y desplegado en un entorno Docker Swarm. El sistema incluye características avanzadas como balanceo de carga, monitoreo, alertas y autoescalado automático.

## Arquitectura del Sistema

### 1. Aplicación Principal (`app`)
- **Tecnología**: Node.js con Express
- **Base de Datos**: MongoDB
- **Métricas**: Integración con Prometheus
- **Funcionalidades**:
  - API REST para gestión de paquetes
  - Métricas de rendimiento en tiempo real
  - Identificación de instancias para seguimiento
  - Endpoint `/metrics` para monitoreo

### 2. Balanceador de Carga (NGINX)
- **Configuración**: Balanceo de carga con algoritmo `least_conn`
- **Puerto**: 8080
- **Características**:
  - Distribución eficiente de tráfico entre instancias
  - Configuración optimizada para alta disponibilidad

### 3. Base de Datos (MongoDB)
- **Versión**: MongoDB 6
- **Almacenamiento**: Volumen persistente `mongo-data`
- **Configuración**:
  - Despliegue solo en nodos manager
  - Inicialización con script personalizado

### 4. Monitoreo y Métricas

#### cAdvisor
- **Propósito**: Monitoreo de contenedores
- **Puerto**: 8081
- **Métricas**: Uso de recursos por contenedor

#### Prometheus
- **Configuración**: Monitoreo personalizado
- **Puerto**: 9090
- **Alertas**: Integración con Alertmanager
- **Reglas**: Configuración de alertas personalizadas

#### Alertmanager
- **Propósito**: Gestión de alertas
- **Puerto**: 9093
- **Integración**: Notificaciones vía webhook

#### Grafana
- **Propósito**: Visualización de métricas
- **Puerto**: 3000
- **Fuentes de Datos**: Prometheus

### 5. Autoescalador
- **Tecnología**: Python con Flask
- **Puerto**: 6000
- **Funcionamiento**:
  - Escucha webhooks de Alertmanager
  - Escala automáticamente el servicio basado en métricas
  - Interfaz REST para escalado manual

## Despliegue

### Requisitos Previos
- Docker Engine
- Docker Swarm inicializado
- Acceso a internet para descargar imágenes

### Comandos de Despliegue

```bash
# Inicializar Swarm (si no está ya inicializado)
docker swarm init

# Desplegar la pila completa
docker stack deploy -c docker-stack.yml package_system
```

### Verificación del Despliegue

```bash
# Ver servicios
docker service ls

# Ver logs de un servicio
docker service logs package_system_app

# Ver estado de los nodos
docker node ls
```

## Acceso a los Servicios

- **Aplicación**: http://localhost:8080
- **Grafana**: http://localhost:3000
  - Usuario: admin
  - Contraseña: admin (cambiar en primer inicio)
- **Prometheus**: http://localhost:9090
- **cAdvisor**: http://localhost:8081
- **Alertmanager**: http://localhost:9093

## Escalado Manual

```bash
# Escalar el servicio de la aplicación
docker service scale package_system_app=3
```

## Monitoreo y Alertas

### Métricas Disponibles
- `http_requests_total`: Número total de peticiones HTTP
- `http_request_duration_seconds`: Tiempo de respuesta de las peticiones
- Métricas del sistema (CPU, memoria, red, etc.)

### Alertas Configuradas
- Alto uso de CPU en contenedores
- Tiempo de respuesta elevado
- Errores HTTP


## Solución de Problemas

### Ver logs
```bash
docker service logs package_system_app
```

### Inspeccionar servicio
```bash
docker service inspect package_system_app
```

### Ver métricas de un contenedor
```bash
docker stats <container_id>
```

