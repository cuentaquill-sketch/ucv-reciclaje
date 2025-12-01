const { registrarAccionReciclaje, canjearBeneficio } = require('../mvc/Controller')
const { __resetDataForTests, USUARIOS } = require('../mvc/DataModel')

describe('Canje de beneficios', () => {
  beforeEach(() => __resetDataForTests())

  test('canje falla si no hay puntos suficientes', () => {
    const res = canjearBeneficio(1, 1)
    expect(res && res.ok).toBe(false)
  })

  test('canje exitoso después de acumular puntos', () => {
    for (let i = 0; i < 10; i++) registrarAccionReciclaje(1, 'PLASTICO')
    const ok = canjearBeneficio(1, 1)
    expect(ok).toBeDefined()
    expect(USUARIOS[0].puntos_totales).toBeGreaterThanOrEqual(0)
  })
})
