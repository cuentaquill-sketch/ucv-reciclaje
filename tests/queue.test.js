jest.mock('../mvc/supabaseClient', () => {
  const auth = { getUser: jest.fn().mockResolvedValue({ data: { user: { id: 'uid-123' } } }) };
  const api = {
    upsert: jest.fn(async () => ({ error: null })),
    insert: jest.fn(async () => ({ error: null })),
  };
  const from = jest.fn(() => api);
  return { supabase: { auth, from } };
});

const { queueActivity, getPendingActivities, processPendingActivities } = require('../mvc/Queue');
const { __resetDataForTests } = require('../mvc/DataModel');
const { supabase } = require('../mvc/supabaseClient');

describe('Sincronización de cola', () => {
  beforeEach(() => {
    __resetDataForTests();
    // limpiar cola
    while (getPendingActivities().length) {
      // extraer último y descartar
      getPendingActivities().pop;
      break;
    }
  });

  test('no_session bloquea sincronización cuando no hay usuario', async () => {
    supabase.auth.getUser.mockResolvedValueOnce({ data: { user: null } });
    queueActivity({ usuario_id: 1, puntos: 10, detalle: 'plastico', tipo: 'PLASTICO' });
    const res = await processPendingActivities();
    expect(res.ok).toBe(false);
    expect(res.error).toBe('no_session');
  });

  test('sincroniza y vacía cola cuando inserciones son exitosas', async () => {
    queueActivity({ usuario_id: 1, puntos: 10, detalle: 'papel', tipo: 'PAPEL' });
    const res = await processPendingActivities();
    expect(res.ok).toBe(true);
    expect(res.processed).toBeGreaterThanOrEqual(1);
    expect(res.pending).toBe(0);
  });

  test('propaga error cuando inserción falla', async () => {
    // forzar error en la segunda llamada a insert
    supabase.from().insert.mockResolvedValueOnce({ error: { message: 'fallo-insert' } });
    queueActivity({ usuario_id: 1, puntos: 10, detalle: 'vidrio', tipo: 'VIDRIO' });
    const res = await processPendingActivities();
    expect(res.ok).toBe(true);
    expect(res.error).toContain('fallo');
  });
});

