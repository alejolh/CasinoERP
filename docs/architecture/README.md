# Arquitectura propuesta del ERP de casino

## Objetivo
Establecer una arquitectura profesional, escalable y mantenible para un sistema ERP orientado a operaciones de casino, con soporte para múltiples empresas (multi-tenant), autenticación JWT, RBAC, FastAPI como backend y React como frontend.

## Principios
- Clean Architecture
- SOLID
- separación por módulos de negocio
- reglas de negocio en backend
- interfaz desacoplada del dominio
- trazabilidad y auditoría
- preparación para SaaS multi-tenant

## Capas
1. Frontend React + TypeScript
2. Backend FastAPI + Python
3. PostgreSQL
4. Almacenamiento de archivos
5. Observabilidad y auditoría

## Estructura general
- apps/web
- apps/api
- packages/shared
- docs/architecture
- infra
