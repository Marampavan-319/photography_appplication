# Backend domain modules

Create one module per domain listed in `../../README.md`: authentication, customers, catalogue, orders, uploads, ambassadors, commissions, manufacturing, payments, support, notifications, and reporting.

Each module should own its contract, validation, authorization rules, business logic, persistence access, and tests. Keep transport handlers separate from domain rules and external-provider adapters. The initial deployment can be a modular monolith; do not split into microservices without a demonstrated operational need.
