const { registrarAccionReciclaje, getActividades } = require('../mvc/Controller')
const { __resetDataForTests } = require('../mvc/DataModel')

describe('Historial de actividades', () => {
  beforeEach(() => __resetDataForTests())

  test('acumula actividades tras escaneos', () => {
    registrarAccionReciclaje(1, 'PLASTICO')
    registrarAccionReciclaje(1, 'PAPEL')
    const acts = getActividades(1)
    expect(Array.isArray(acts)).toBe(true)
    expect(acts.length).toBeGreaterThanOrEqual(1)
    expect(acts[0]).toHaveProperty('detalle')
  })
})

