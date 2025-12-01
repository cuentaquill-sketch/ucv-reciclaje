const { registrarAccionReciclaje } = require('../mvc/Controller')
const { __resetDataForTests } = require('../mvc/DataModel')

describe('Validación de usuario', () => {
  beforeEach(() => __resetDataForTests())

  test('rechaza acciones con usuario inválido', () => {
    const res = registrarAccionReciclaje(999, 'PLASTICO')
    expect(res && res.ok).toBe(false)
    expect(res && res.error).toBeDefined()
  })
})

