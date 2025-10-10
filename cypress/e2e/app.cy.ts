describe('Horse Racing App - E2E', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('loads homepage and main panels', () => {
    cy.contains('Horse Racing').should('be.visible')
    cy.contains('Program').should('be.visible')
    cy.contains('Results').should('be.visible')
  })

  it('generates program and shows horses count', () => {
    cy.contains('button', 'GENERATE PROGRAM').click()
    // After generation, horse list header shows (x/20)
    cy.contains(/Horse List \(\d+\/20\)/).should('be.visible')
  })

  it('starts race when schedule exists', () => {
    cy.contains('button', 'GENERATE PROGRAM').click()
    cy.contains('button', 'START RACE').click()
    // RaceTrack bottom info should change from Waiting… to Lap text
    cy.contains(/Lap .*m/).should('exist')
  })

  it('pauses and resumes race', () => {
    cy.contains('button', 'GENERATE PROGRAM').click()
    cy.contains('button', 'START RACE').click()

    cy.contains('button', 'PAUSE').click()
    cy.contains('PAUSED').should('be.visible')

    cy.contains('button', 'RESUME').click()
    cy.contains('PAUSED').should('not.exist')
  })

  it('resets game to idle state', () => {
    cy.contains('button', 'GENERATE PROGRAM').click()
    cy.contains('button', 'RESET').click()

    // After reset, Start button is available again in idle
    cy.contains('button', 'START RACE').should('exist')
    // And horse list may be empty again
    cy.contains('No horses generated yet').should('exist')
  })

  it('generates 6 rounds with expected distances', () => {
    cy.contains('button', 'GENERATE PROGRAM').click()
    ;[1200,1400,1600,1800,2000,2200].forEach(d => {
      cy.contains(`${d}m`).should('exist')
    })
  })
  
  it('clamps horse input to 20', () => {
    // eslint-disable-next-line cypress/unsafe-to-chain-command
    cy.get('#horse-count').clear().type('25')
    cy.contains('button', 'GENERATE PROGRAM').click()
    cy.contains(/Horse List \(\d+\/20\)/).should('be.visible')
  })
  
  it('moves to next round after completion', () => {
    cy.contains('button', 'GENERATE PROGRAM').click()
    cy.contains('button', 'START RACE').click()
    // chờ có “Lap …m”, sau đó đợi đổi sang lap sau
    cy.contains(/1\.st Lap .*m/).should('exist')
    cy.contains(/2\.st Lap .*m/, { timeout: 60000 }).should('exist')
  })
  
  it('pause keeps progress stable, resume continues', () => {
    cy.contains('button', 'GENERATE PROGRAM').click()
    cy.contains('button', 'START RACE').click()
    cy.contains('button', 'PAUSE').click()
    cy.contains('PAUSED').should('be.visible')
    // kiểm tra một số text progress giữ nguyên
    cy.contains(/Lap .*m/).invoke('text').then(t1 => {
      // eslint-disable-next-line cypress/no-unnecessary-waiting
      cy.wait(1000)
      cy.contains(/Lap .*m/).invoke('text').should(t2 => expect(t2).eq(t1))
    })
    cy.contains('button', 'RESUME').click()
    cy.contains('PAUSED').should('not.exist')
  })
  
  it('reset during race returns to idle', () => {
    cy.contains('button', 'GENERATE PROGRAM').click()
    cy.contains('button', 'START RACE').click()
    cy.contains('button', 'RESET').click()
    cy.contains('button', 'START RACE').should('exist')
    cy.contains('No horses generated yet').should('exist')
  })
  
  it('mobile layout renders cards', () => {
    cy.viewport('iphone-6')
    cy.visit('/')
    cy.contains('button', 'GENERATE PROGRAM').click()
    cy.get('.horse-item').should('have.length.greaterThan', 0)
  })
})


