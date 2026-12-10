// Frontend runtime configuration.
// Enterprise habit: never hard-code backend URLs inside components/services.
// The only place the API origin is defined is here.
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:8000',
};
