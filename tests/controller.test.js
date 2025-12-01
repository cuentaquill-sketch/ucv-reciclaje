const { registrarAccionReciclaje, getActividades } = require('../mvc/Controller')
const { __resetDataForTests, USUARIOS } = require('../mvc/DataModel')

describe('Controller reciclaje', () => {
  beforeEach(() => {
    __resetDataForTests()
  })

  test('registra reciclaje y suma puntos', () => {
    const res = registrarAccionReciclaje(1, 'PLASTICO')
    expect(res.ok).toBe(true)
    expect(USUARIOS[0].puntos_totales).toBeGreaterThanOrEqual(10)
    const acts = getActividades(1)
    expect(acts.length).toBe(1)
  })

  test('anti-fraude evita doble escaneo inmediato', () => {
    const a = registrarAccionReciclaje(1, 'PAPEL')
    expect(a.ok).toBe(true)
    const b = registrarAccionReciclaje(1, 'PAPEL')
    expect(b.ok).toBe(false)
    expect(b.error).toBe('rate_limit')
  })
})

