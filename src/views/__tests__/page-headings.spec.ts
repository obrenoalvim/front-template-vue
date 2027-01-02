import { describe, it, expect, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query'
import { createHead } from '@unhead/vue/client'
import { i18n } from '@/i18n'
import HomeView from '@/views/HomeView.vue'
import AccountView from '@/views/AccountView.vue'
import AdminView from '@/views/AdminView.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import LoginView from '@/views/auth/LoginView.vue'
import RegisterView from '@/views/auth/RegisterView.vue'
import ForgotPasswordView from '@/views/auth/ForgotPasswordView.vue'
import ResetPasswordView from '@/views/auth/ResetPasswordView.vue'

const pages = [
  ['HomeView', HomeView, 'home.title'],
  ['AccountView', AccountView, 'account.title'],
  ['AdminView', AdminView, 'admin.title'],
  ['NotFoundView', NotFoundView, 'notFound.title'],
  ['LoginView', LoginView, 'auth.login.title'],
  ['RegisterView', RegisterView, 'auth.register.title'],
  ['ForgotPasswordView', ForgotPasswordView, 'auth.forgot.title'],
  ['ResetPasswordView', ResetPasswordView, 'auth.reset.title'],
] as const

describe('page headings', () => {
  beforeEach(() => {
    i18n.global.locale.value = 'en'
  })

  it.each(pages)('%s has exactly one h1 with the page title', async (_name, view, key) => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/:locale(en|pt)/:pathMatch(.*)*', component: view }],
    })
    await router.push('/en/page')
    await router.isReady()

    const wrapper = mount(view, {
      global: {
        plugins: [
          createPinia(),
          i18n,
          router,
          createHead(),
          [
            VueQueryPlugin,
            { queryClient: new QueryClient({ defaultOptions: { queries: { retry: false } } }) },
          ],
        ],
      },
    })
    await flushPromises()

    const headings = wrapper.findAll('h1')
    expect(headings).toHaveLength(1)
    expect(wrapper.find('h1').text()).toBe(i18n.global.t(key))
  })
})
