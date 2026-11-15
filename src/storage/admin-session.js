// Compatibility shim — single module instance lives in lib/ so the express
// surface and the admin routers never see two copies of the same state.
export * from '../../lib/admin-session.js';
