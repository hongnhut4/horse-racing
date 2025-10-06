import { createStore } from 'vuex'
import game from '@/store/modules/game'
import type { RootState } from './types'

export default createStore<RootState>({
  modules: {
    game
  }
})
