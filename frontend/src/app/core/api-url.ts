// При разработке (ng serve, порт 4200) бэкенд работает на порту 3000,
// а на хостинге фронтенд и API находятся на одном адресе.
export const API_URL = location.port === '4200' ? 'http://localhost:3000/api' : '/api';
