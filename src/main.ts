import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { VueQueryPlugin } from '@tanstack/vue-query'

import App from './App.vue'
import router from './router'
import i18n from './i18n'
import './assets/style.css'

import { library } from '@fortawesome/fontawesome-svg-core'
import {
  faArrowsRotate,
  faPlus,
  faChevronDown,
  faChevronUp,
  faWandMagicSparkles,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'

const app = createApp(App)
app.use(VueQueryPlugin, {
  queryClientConfig: {
    defaultOptions: {
      queries: {
        staleTime: 10_000, // data considered fresh for 10s
        gcTime: 5 * 60_000, // unused cache garbage collected after 5min
        retry: 0, // don't retry failed requests to surface errors immediately, rely on polling to recover
        refetchOnWindowFocus: true, // refetch when user returns to tab
      },
    },
  },
})
app.use(createPinia())
app.use(router)
app.use(i18n)

library.add(faArrowsRotate, faPlus, faChevronDown, faChevronUp, faWandMagicSparkles)

app.component('font-awesome-icon', FontAwesomeIcon)

app.mount('#app')
