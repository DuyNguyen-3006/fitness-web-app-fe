# Shared code

ui contains reusable controls, api contains the common HTTP client, and utils contains general-purpose functions. Add actual reusable implementations as they are needed. Never import pages or feature-specific modules from shared.

When implementing http.js, use the agreed API Gateway URL, propagate request failures and keep domain endpoint paths inside each feature. Authentication must follow the backend contract. Vite VITE_* variables are public browser configuration and must never contain secrets.
